/**
 *  controller
 */

import { factories } from '@strapi/strapi'
import type { Core } from '@strapi/strapi'
import { findDocumentsPage } from '../utils/document-pagination'
import { sendDogChangeMail } from '../utils/dog-change-mail'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyController = Record<string, any>

// Haversine-Formel für Distanzberechnung
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
	const R = 6371 // Erdradius in km
	const dLat = ((lat2 - lat1) * Math.PI) / 180
	const dLon = ((lon2 - lon1) * Math.PI) / 180
	const a =
		Math.sin(dLat / 2) * Math.sin(dLat / 2) +
		Math.cos((lat1 * Math.PI) / 180) *
		Math.cos((lat2 * Math.PI) / 180) *
		Math.sin(dLon / 2) *
		Math.sin(dLon / 2)
	const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
	return R * c
}

const VALID_SEX = ['M', 'F'] as const
const VALID_COLOR = ['S', 'SM', 'B'] as const
const VALID_HD = ['A1', 'A2', 'B1', 'B2'] as const
const VALID_SOD1 = ['N_N', 'N_DM', 'DM_DM'] as const

type SexValue = (typeof VALID_SEX)[number]
type ColorValue = (typeof VALID_COLOR)[number]
type HDValue = (typeof VALID_HD)[number]
type SOD1Value = (typeof VALID_SOD1)[number]

interface DogSearchQuery {
	name?: string
	sex?: string
	color?: string
	hd?: string
	sod1?: string
	eyesCheck?: string
	heartCheck?: string
	colorCheck?: string
	ownerCIds?: string | string[]
	cBreederId?: string | number
	maxAge?: string | number
	lat?: string | number
	lng?: string | number
	maxDistance?: string | number
	page?: string | number
	pageSize?: string | number
	sort?: string | string[]
}

const toStringArray = (value: unknown): string[] => {
	if (Array.isArray(value)) {
		return value
			.flatMap((entry) => (typeof entry === 'string' ? entry.split(',') : []))
			.map((entry) => entry.trim())
			.filter(Boolean)
	}
	if (typeof value === 'string') {
		return value
			.split(',')
			.map((entry) => entry.trim())
			.filter(Boolean)
	}
	return []
}

const toNumber = (value: unknown, fallback: number): number => {
	if (typeof value !== 'string' && typeof value !== 'number') return fallback
	const parsed = Number.parseFloat(String(value))
	return Number.isFinite(parsed) ? parsed : fallback
}

const toInt = (value: unknown, fallback: number): number => {
	if (typeof value !== 'string' && typeof value !== 'number') return fallback
	const parsed = Number.parseInt(String(value), 10)
	return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

const toSortArray = (value: unknown): string[] => {
	const list = toStringArray(value)
	return list.length > 0 ? list : ['fullKennelName:asc']
}

const MINE_SORT_FIELDS = new Set(['dateOfBirth', 'fullKennelName', 'givenName'])

const toMineSort = (value: unknown): string[] => {
	const raw = value && typeof value === 'object' && !Array.isArray(value)
		? Object.values(value as Record<string, unknown>)
		: value
	const safe = toStringArray(raw).filter((entry) => {
		const [field, direction] = entry.split(':')
		if (!field || !MINE_SORT_FIELDS.has(field)) {
			return false
		}
		return direction === undefined || direction === 'asc' || direction === 'desc'
	})
	return safe.length > 0 ? safe : ['dateOfBirth:desc']
}

async function loadUserFromRequest(strapi: Core.Strapi, ctx: any) {
	const jwtService = strapi.plugin('users-permissions')?.service('jwt') as {
		getToken?: (context: unknown) => Promise<{ id?: number | string } | null>
	} | undefined
	if (!jwtService?.getToken) {
		return null
	}

	try {
		const payload = await jwtService.getToken(ctx)
		const userId = payload?.id
		if (userId == null) {
			return null
		}

		return strapi.db.query('plugin::users-permissions.user').findOne({
			where: { id: userId },
			select: ['id', 'documentId', 'firstName', 'lastName', 'username', 'membershipNumber'],
		}) as Promise<Record<string, unknown> | null>
	} catch {
		return null
	}
}

const parsePagination = (
	query: DogSearchQuery,
): { page: number; pageSize: number } => ({
	page: toInt(query.page, 1),
	pageSize: toInt(query.pageSize, 10),
})

const toTriStateBool = (value: unknown): boolean | null => {
	if (value === 'true' || value === true) return true
	if (value === 'false' || value === false) return false
	return null
}

/**
 * Ja: nur explizit true.
 * Nein: false oder nicht gesetzt. Fehlende Untersuchungen liegen als null vor,
 * nicht als false, und gehören zur Differenz gegenüber Ja.
 */
const pushTriStateCondition = (
	conditions: Array<Record<string, unknown>>,
	field: 'EyesCheck' | 'HeartCheck' | 'ColorCheck',
	value: boolean | null,
) => {
	if (value === null) return
	if (value) {
		conditions.push({ [field]: { $eq: true } })
		return
	}
	conditions.push({
		$or: [{ [field]: { $eq: false } }, { [field]: { $null: true } }],
	})
}

const PEDIGREE_SELECT = [
	'id',
	'documentId',
	'fullKennelName',
	'givenName',
	'dateOfBirth',
	'dateOfDeath',
] as const

/** UI zeigt 3 Ahnen-Generationen: Eltern → Großeltern → Urgroßeltern */
const PEDIGREE_ANCESTOR_GENERATIONS = 3

const getParentDogId = async (
	strapi: Core.Strapi,
	dogId: number,
	relation: 'father' | 'mother',
): Promise<number | null> => {
	const table = relation === 'father' ? 'dogs_father_lnk' : 'dogs_mother_lnk'
	const link = await strapi.db.connection(table)
		.select('inv_dog_id')
		.where('dog_id', dogId)
		.first()

	const parentId = link?.inv_dog_id
	return typeof parentId === 'number' ? parentId : null
}

const pedigreeCacheKey = (dogId: number, generationsLeft: number): string =>
	`${dogId}:${generationsLeft}`

const loadPedigreeNode = async (
	strapi: Core.Strapi,
	dogId: number,
	generationsLeft: number,
	cache: Map<string, Record<string, any>>,
): Promise<Record<string, any> | null> => {
	const cacheKey = pedigreeCacheKey(dogId, generationsLeft)
	if (cache.has(cacheKey)) {
		return cache.get(cacheKey)!
	}

	const record = await strapi.db.query('plugin::hzd-plugin.dog').findOne({
		where: { id: dogId },
		select: [...PEDIGREE_SELECT],
	})

	if (!record) {
		return null
	}

	const node: Record<string, any> = {
		...record,
		father: null,
		mother: null,
	}

	if (generationsLeft > 0) {
		const fatherId = await getParentDogId(strapi, dogId, 'father')
		const motherId = await getParentDogId(strapi, dogId, 'mother')

		if (fatherId != null) {
			node.father = await loadPedigreeNode(
				strapi,
				fatherId,
				generationsLeft - 1,
				cache,
			)
		}

		if (motherId != null) {
			node.mother = await loadPedigreeNode(
				strapi,
				motherId,
				generationsLeft - 1,
				cache,
			)
		}
	}

	cache.set(cacheKey, node)
	return node
}

const enrichDogPedigreeTransitive = async (
	strapi: Core.Strapi,
	dog: Record<string, any>,
	cache: Map<string, Record<string, any>>,
): Promise<void> => {
	const dogId = dog.id
	if (typeof dogId !== 'number') {
		return
	}

	const fatherId = await getParentDogId(strapi, dogId, 'father')
	const motherId = await getParentDogId(strapi, dogId, 'mother')
	const generationsBelowDog = PEDIGREE_ANCESTOR_GENERATIONS - 1

	if (fatherId != null) {
		const existingOwner = dog.father?.owner
		dog.father = await loadPedigreeNode(
			strapi,
			fatherId,
			generationsBelowDog,
			cache,
		)
		if (dog.father && existingOwner) {
			dog.father.owner = existingOwner
		}
	}

	if (motherId != null) {
		const existingOwner = dog.mother?.owner
		dog.mother = await loadPedigreeNode(
			strapi,
			motherId,
			generationsBelowDog,
			cache,
		)
		if (dog.mother && existingOwner) {
			dog.mother.owner = existingOwner
		}
	}
}

const enrichDogWithBreeder = async (
	strapi: Core.Strapi,
	dog: Record<string, any>,
	breedersByCId: Map<number, any>,
): Promise<Record<string, any>> => {
	const cBreederId = typeof dog.cBreederId === 'number' ? dog.cBreederId : null
	if (cBreederId == null) {
		dog.breeder = null
		return dog
	}

	let breeder = breedersByCId.get(cBreederId)
	if (!breeder) {
		breeder = await strapi.db.query('plugin::hzd-plugin.breeder').findOne({
			where: { cId: cBreederId, BreederRole: 'B' },
		})
		if (!breeder) {
			breeder = await strapi.db.query('plugin::hzd-plugin.breeder').findOne({
				where: { cId: cBreederId },
			})
		}
		if (breeder) {
			breedersByCId.set(cBreederId, breeder)
		}
	}

	dog.breeder = breeder ?? null
	return dog
}

const loadExcludedBreederCIds = async (strapi: Core.Strapi): Promise<number[]> => {
	// Schema hat aktuell kein `HasNoDogsAvailabe` — daher wird der Filter vorerst nicht angewendet.
	// Sobald das Feld ergänzt ist, hier aktivieren.
	const candidate = await strapi.db.query('plugin::hzd-plugin.breeder').findMany({
		select: ['cId'],
		// where: { HasNoDogsAvailabe: true },
		limit: 1,
	})
	if (Array.isArray(candidate) && candidate.length > 0) {
		// Schema hat das Feld (noch) nicht — keine Ausschlüsse.
	}
	return []
}

const toFilterConditions = async (
	strapi: Core.Strapi,
	query: DogSearchQuery,
): Promise<Array<Record<string, unknown>>> => {
	const conditions: Array<Record<string, unknown>> = []

	// Standard: nur fertile Hunde
	conditions.push({ cFertile: { $eq: true } })

	// Disabled: false oder null
	conditions.push({
		$or: [{ Disabled: { $eq: false } }, { Disabled: { $null: true } }],
	})

	const name = typeof query.name === 'string' ? query.name.trim() : ''
	if (name.length > 0) {
		conditions.push({
			$or: [
				{ givenName: { $containsi: name } },
				{ fullKennelName: { $containsi: name } },
			],
		})
	}

	const sex = typeof query.sex === 'string' ? query.sex.trim() : ''
	if (sex.length > 0 && (VALID_SEX as readonly string[]).includes(sex)) {
		conditions.push({ sex: { $eq: sex as SexValue } })
	}

	const color = typeof query.color === 'string' ? query.color.trim() : ''
	if (color.length > 0 && (VALID_COLOR as readonly string[]).includes(color)) {
		conditions.push({ color: { $eq: color as ColorValue } })
	}

	const hd = typeof query.hd === 'string' ? query.hd.trim() : ''
	if (hd.length > 0 && (VALID_HD as readonly string[]).includes(hd)) {
		conditions.push({ HD: { $eq: hd as HDValue } })
	}

	const sod1 = typeof query.sod1 === 'string' ? query.sod1.trim() : ''
	if (sod1.length > 0 && (VALID_SOD1 as readonly string[]).includes(sod1)) {
		conditions.push({ SOD1: { $eq: sod1 as SOD1Value } })
	}

	pushTriStateCondition(conditions, 'EyesCheck', toTriStateBool(query.eyesCheck))
	pushTriStateCondition(conditions, 'HeartCheck', toTriStateBool(query.heartCheck))
	pushTriStateCondition(conditions, 'ColorCheck', toTriStateBool(query.colorCheck))

	// Besitzer / Züchter
	const ownerCIds = toStringArray(query.ownerCIds)
		.map((id) => Number.parseInt(id, 10))
		.filter((id) => Number.isFinite(id))

	const cBreederIdRaw = query.cBreederId
	const cBreederId =
		typeof cBreederIdRaw === 'number'
			? cBreederIdRaw
			: typeof cBreederIdRaw === 'string' && cBreederIdRaw.trim().length > 0
				? Number.parseInt(cBreederIdRaw, 10)
				: NaN

	if (ownerCIds.length > 0) {
		conditions.push({ owner: { cId: { $in: ownerCIds } } })
	} else if (Number.isFinite(cBreederId)) {
		conditions.push({ cBreederId: { $eq: cBreederId } })
	} else {
		const excludedBreederCIds = await loadExcludedBreederCIds(strapi)
		if (excludedBreederCIds.length > 0) {
			conditions.push({
				$or: [
					{ cBreederId: { $null: true } },
					{ cBreederId: { $notIn: excludedBreederCIds } },
				],
			})
		}
	}

	// maxAge: nur Hunde, deren dateOfBirth >= (heute - maxAge Jahre)
	const maxAgeRaw = query.maxAge
	if (maxAgeRaw !== undefined && maxAgeRaw !== null && maxAgeRaw !== '') {
		const maxAge =
			typeof maxAgeRaw === 'number' ? maxAgeRaw : Number.parseInt(String(maxAgeRaw), 10)
		if (Number.isFinite(maxAge) && maxAge > 0) {
			const date = new Date()
			date.setFullYear(date.getFullYear() - maxAge)
			const dateString = date.toISOString().split('T')[0]
			conditions.push({ dateOfBirth: { $gte: dateString } })
		}
	}

	return conditions
}

const publicDogPopulate = {
	owner: {
		fields: [
			'documentId',
			'firstName',
			'lastName',
			'city',
			'zip',
			'phone',
			'cEmail',
			'countryCode',
			'locationLat',
			'locationLng',
		],
	},
	father: {
		fields: ['documentId', 'fullKennelName', 'givenName', 'dateOfBirth', 'dateOfDeath'],
		populate: {
			owner: {
				fields: [
					'documentId',
					'firstName',
					'lastName',
					'city',
					'zip',
					'phone',
					'cEmail',
					'countryCode',
					'locationLat',
					'locationLng',
				],
			},
		},
	},
	mother: {
		fields: ['documentId', 'fullKennelName', 'givenName', 'dateOfBirth', 'dateOfDeath'],
		populate: {
			owner: {
				fields: [
					'documentId',
					'firstName',
					'lastName',
					'city',
					'zip',
					'phone',
					'cEmail',
					'countryCode',
					'locationLat',
					'locationLng',
				],
			},
		},
	},
	Images: true,
	avatar: true,
	DogDocument: {
		populate: { MediaFile: true },
	},
}

const decodeRouteKey = (value: unknown): string => {
	if (typeof value !== 'string') {
		return ''
	}
	try {
		return decodeURIComponent(value).trim()
	} catch {
		return value.trim()
	}
}

const coreControllerFactory = factories.createCoreController(
	'plugin::hzd-plugin.dog',
	({ strapi }: { strapi: Core.Strapi }) => {
		const service = strapi.service('plugin::hzd-plugin.dog')

		return {
			async find(ctx: any) {
				const { lat, lng } = ctx.query ?? {}
				if (lat && lng) {
					return service.find(ctx)
				}

				return Object.getPrototypeOf(this).find.call(this, ctx)
			},

			async findMine(ctx: any) {
				const user = await loadUserFromRequest(strapi, ctx)
				const documentId = typeof user?.documentId === 'string'
					? user.documentId
					: ''
				if (!documentId) {
					return ctx.unauthorized('Nicht authentifiziert')
				}

				const query = (ctx.query ?? {}) as DogSearchQuery & {
					pagination?: { page?: string | number; pageSize?: string | number }
				}
				const page = toInt(query.pagination?.page ?? query.page, 1)
				const pageSize = Math.min(
					toInt(query.pagination?.pageSize ?? query.pageSize, 100),
					100,
				)
				const result = await findDocumentsPage(
					strapi,
					'plugin::hzd-plugin.dog',
					{
						sort: toMineSort(query.sort),
						page,
						pageSize,
						filters: {
							$and: [
								{ cFertile: { $eq: true } },
								{ owner: { documentId: { $eq: documentId } } },
							],
						},
					},
				)

				return {
					data: result.results,
					meta: { pagination: result.pagination },
				}
			},

			async search(ctx: any) {
				const rawQuery = (ctx?.query ?? {}) as DogSearchQuery
				const filterConditions = await toFilterConditions(strapi, rawQuery)
				const { page, pageSize } = parsePagination(rawQuery)
				const sort = toSortArray(rawQuery.sort)
				const searchLat = toNumber(rawQuery.lat, NaN)
				const searchLng = toNumber(rawQuery.lng, NaN)
				// Ohne gewählte Entfernung nicht auf 100 km filtern. Die Karte sendet
				// die IP-Position nur für den eigenen Marker, nicht als Suchradius.
				const maxDist = toNumber(rawQuery.maxDistance, NaN)
				const hasGeo =
					Number.isFinite(searchLat) &&
					Number.isFinite(searchLng) &&
					Number.isFinite(maxDist) &&
					maxDist > 0

				const result = await findDocumentsPage(
					strapi,
					'plugin::hzd-plugin.dog',
					{
						populate: publicDogPopulate,
						sort,
						page: hasGeo ? 1 : page,
						pageSize: hasGeo ? 1000 : pageSize,
						filters: filterConditions.length > 0
							? { $and: filterConditions }
							: undefined,
					},
				)

				let results: any[] = result.results

				// Breeder-Anreicherung (cBreederId -> breeder record)
				const breedersByCId = new Map<number, any>()
				const pedigreeCache = new Map<string, Record<string, any>>()
				results = await Promise.all(
					results.map(async (dog) => {
						const enriched = await enrichDogWithBreeder(strapi, dog, breedersByCId)
						await enrichDogPedigreeTransitive(strapi, enriched, pedigreeCache)
						return enriched
					}),
				)

				// Distanz-Filterung im Backend (Haversine auf owner.locationLat/Lng)
				let total = results.length
				if (hasGeo) {
					results = results
						.map((dog) => {
							const owner = dog.owner
							const lat = owner ? Number.parseFloat(String(owner.locationLat)) : NaN
							const lng = owner ? Number.parseFloat(String(owner.locationLng)) : NaN
							if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
								return { dog, distance: null }
							}
							const distance = calculateDistance(searchLat, searchLng, lat, lng)
							return { dog, distance }
						})
						.filter(({ distance }) => distance !== null && distance <= maxDist)
						.sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0))
						.map(({ dog, distance }) => {
							if (distance != null) {
								dog.distance = Math.round(distance * 100) / 100
							}
							return dog
						})
					total = results.length
				}

				let paginatedResults = results
				let pagination = result.pagination

				if (hasGeo) {
					const startIndex = (page - 1) * pageSize
					const endIndex = startIndex + pageSize
					paginatedResults = results.slice(startIndex, endIndex)
					pagination = {
						page,
						pageSize,
						pageCount: Math.max(1, Math.ceil(total / pageSize)),
						total,
					}
				}

				return {
					data: paginatedResults,
					meta: { pagination },
				}
			},

			async findPublic(ctx: any) {
				const key = decodeRouteKey(ctx.params?.key)
				if (!key) {
					return ctx.notFound('Hund nicht gefunden.')
				}

				const loadByFilter = async (filters: Record<string, unknown>) => {
					const page = await findDocumentsPage(
						strapi,
						'plugin::hzd-plugin.dog',
						{
							populate: publicDogPopulate,
							page: 1,
							pageSize: 1,
							filters,
						},
					)
					return page.results[0] ?? null
				}

				const slugKey = key.replace(/^\/+/, '')
				const storedSlug = slugKey ? `/${slugKey}` : ''
				const dog = (storedSlug
					? await loadByFilter({ Slug: { $eq: storedSlug } })
					: null)
					?? (slugKey && slugKey !== storedSlug
						? await loadByFilter({ Slug: { $eq: slugKey } })
						: null)
					?? await loadByFilter({ documentId: { $eq: key } })

				if (!dog) {
					return ctx.notFound('Hund nicht gefunden.')
				}

				const breedersByCId = new Map<number, any>()
				const pedigreeCache = new Map<string, Record<string, any>>()
				const enriched = await enrichDogWithBreeder(strapi, dog, breedersByCId)
				await enrichDogPedigreeTransitive(strapi, enriched, pedigreeCache)

				ctx.body = { data: enriched }
			},

			async update(ctx: any) {
				const response = await Object.getPrototypeOf(this).update.call(this, ctx)

				// Schalter "Meine Änderungen bitte freigeben" (isDirty) ist beim Speichern aktiv
				const body = ctx.request?.body
				const input = body && typeof body === 'object' && !Array.isArray(body)
					&& body.data && typeof body.data === 'object' && !Array.isArray(body.data)
					? body.data
					: null
				const freigabeRequested = input !== null && input.isDirty === true

				if (freigabeRequested) {
					try {
						const documentId = typeof ctx.params?.id === 'string' ? ctx.params.id : ''
						if (documentId) {
							const dog = await strapi.documents('plugin::hzd-plugin.dog').findOne({
								documentId,
								populate: { breeder: true },
							})
							const user = await loadUserFromRequest(strapi, ctx)

							await sendDogChangeMail(strapi, {
								user: user ?? {},
								dogName: typeof dog?.fullKennelName === 'string'
									? dog.fullKennelName
									: typeof dog?.givenName === 'string'
										? dog.givenName
										: null,
								kennelName: typeof dog?.breeder?.kennelName === 'string'
									? dog.breeder.kennelName
									: null,
								memosReleased: typeof dog?.MemosReleased === 'string'
									? dog.MemosReleased
									: null,
								memosDraft: typeof dog?.MemosDraft === 'string'
									? dog.MemosDraft
									: null,
								dogOwnersMessage: typeof dog?.DogOwnersMessage === 'string'
									? dog.DogOwnersMessage
									: null,
							})
						}
					} catch (error) {
						strapi.log.error(
							`Zuchthund (${typeof ctx.params?.id === 'string'
								? ctx.params.id
								: 'unbekannt'}): Benachrichtigungs-Mail konnte nicht gesendet werden.`,
							error,
						)
					}
				}

				return response
			},
		}
	},
)

export default ({ strapi }: { strapi: Core.Strapi }) => coreControllerFactory({ strapi })
