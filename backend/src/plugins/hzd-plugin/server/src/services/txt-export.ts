/**
 * TXT-Export service.
 *
 * Builds a ZIP archive containing one CSV file per collection (User, Dog,
 * Breeder). The job runs in the background of the Strapi process and exposes
 * a progress status so the admin UI can render a progress bar while the ZIP is
 * created.
 *
 * Rules (kept consistent with the requested export):
 *  - One CSV row per document; columns are the requested attributes only
 *    (no createdAt / updatedAt / id / documentId).
 *  - Relations resolve to the display name of the referenced document; multi
 *    relations are a quoted, "; " separated list.
 *  - Rows are always ordered by cId (ascending); cId is the first column.
 */
import type { Core } from '@strapi/strapi'
import { buildZip, type ZipEntry } from '../utils/zip-builder'
import { findDocumentsPage } from '../utils/document-pagination'
import {
	quoteCell,
	quoteRelationList,
	toBooleanText,
	toDateString,
	toPlainText,
} from '../utils/csv'

const USER_UID = 'plugin::users-permissions.user'
const DOG_UID = 'plugin::hzd-plugin.dog'
const BREEDER_UID = 'plugin::hzd-plugin.breeder'

const PAGE_SIZE = 100
const SORT = ['cId:asc']

type ExportStep = 'users' | 'dogs' | 'breeders'
type ExportPhase = 'idle' | ExportStep | 'done' | 'error'

const STEP_ORDER: ExportStep[] = ['users', 'dogs', 'breeders']

interface Counts {
	processed: number
	total: number
}

type Row = Record<string, unknown>

interface JobState {
	phase: ExportPhase
	users: Counts
	dogs: Counts
	breeders: Counts
	fileName: string | null
	error: string | null
	durationMs: number | null
}

interface ExportStatus {
	phase: ExportPhase
	users: Counts
	dogs: Counts
	breeders: Counts
	fileName: string | null
	error: string | null
	durationMs: number | null
}

interface ExportColumn {
	header: string
	value: (row: Row) => string
}

let job: JobState = idleJob()
let running = false
let cancelRequested = false
let zipBuffer: Buffer | null = null

function emptyCounts(): Counts {
	return { processed: 0, total: 0 }
}

function idleJob(): JobState {
	return {
		phase: 'idle',
		users: emptyCounts(),
		dogs: emptyCounts(),
		breeders: emptyCounts(),
		fileName: null,
		error: null,
		durationMs: null,
	}
}

class ExportCancelled extends Error {
	constructor() {
		super('Export abgebrochen.')
		this.name = 'ExportCancelled'
	}
}

function isExportCancelled(error: unknown): boolean {
	return error instanceof ExportCancelled
}

function throwIfCancelled() {
	if (cancelRequested) {
		throw new ExportCancelled()
	}
}

function describeError(error: unknown): string {
	if (error instanceof Error && error.message) {
		return error.message
	}
	if (error && typeof error === 'object') {
		const details = error as { message?: unknown }
		if (typeof details.message === 'string' && details.message) {
			return details.message
		}
	}
	return 'Unbekannter Fehler'
}

function yieldToEventLoop() {
	return new Promise<void>((resolve) => {
		setImmediate(resolve)
	})
}

function createFileName() {
	const now = new Date()
	const yyyy = now.getFullYear()
	const mm = String(now.getMonth() + 1).padStart(2, '0')
	const dd = String(now.getDate()).padStart(2, '0')
	const hh = String(now.getHours()).padStart(2, '0')
	const mi = String(now.getMinutes()).padStart(2, '0')
	const ss = String(now.getSeconds()).padStart(2, '0')
	return `HZD-TXT-Export-${yyyy}${mm}${dd}-${hh}${mi}${ss}.zip`
}

function asList(value: unknown): Row[] {
	if (!Array.isArray(value)) {
		return []
	}
	return value.filter(
		(entry): entry is Row => Boolean(entry) && typeof entry === 'object',
	)
}

/* -------------------------------------------------------------------------- */
/* Display name resolvers                                                     */
/* -------------------------------------------------------------------------- */

function asRecord(value: unknown): Row | null {
	return value && typeof value === 'object' ? (value as Row) : null
}

function pickString(record: Row, key: string): string {
	const value = record[key]
	return typeof value === 'string' ? value.trim() : ''
}

function userDisplayName(user: unknown): string {
	const record = asRecord(user)
	if (!record) {
		return ''
	}
	const displayName = pickString(record, 'DisplayName')
	if (displayName) {
		return displayName
	}
	const name = `${pickString(record, 'firstName')} ${pickString(record, 'lastName')}`.trim()
	if (name) {
		return name
	}
	if (pickString(record, 'email')) {
		return pickString(record, 'email')
	}
	if (pickString(record, 'username')) {
		return pickString(record, 'username')
	}
	if (typeof record.cId === 'number') {
		return `cId=${record.cId}`
	}
	return `id=${String(record.id ?? '')}`
}

function dogDisplayName(dog: unknown): string {
	const record = asRecord(dog)
	if (!record) {
		return ''
	}
	const givenName = pickString(record, 'givenName')
	if (givenName) {
		return givenName
	}
	const kennel = pickString(record, 'fullKennelName')
	if (kennel) {
		return kennel
	}
	if (typeof record.cId === 'number') {
		return `cId=${record.cId}`
	}
	return `id=${String(record.id ?? '')}`
}

function breederDisplayName(breeder: unknown): string {
	const record = asRecord(breeder)
	if (!record) {
		return ''
	}
	const kennelName = pickString(record, 'kennelName')
	if (kennelName) {
		return kennelName
	}
	if (typeof record.cId === 'number') {
		return `cId=${record.cId}`
	}
	return `id=${String(record.id ?? '')}`
}

function roleDisplayName(role: unknown): string {
	const record = asRecord(role)
	if (!record) {
		return ''
	}
	const name = pickString(record, 'name')
	if (name) {
		return name
	}
	return `id=${String(record.id ?? '')}`
}

function userGroupDisplayName(group: unknown): string {
	const record = asRecord(group)
	if (!record) {
		return ''
	}
	const name = pickString(record, 'Name')
	if (name) {
		return name
	}
	const key = pickString(record, 'key')
	if (key) {
		return key
	}
	return `id=${String(record.id ?? '')}`
}

function formDisplayName(form: unknown): string {
	const record = asRecord(form)
	if (!record) {
		return ''
	}
	const name = pickString(record, 'Name')
	if (name) {
		return name
	}
	return `id=${String(record.id ?? '')}`
}

function relationCell(names: string): string {
	// Already the single display name of a 1:1 relation.
	return quoteRelationList([names])
}

function relationListCell(value: unknown, resolve: (item: Row) => string): string {
	return quoteRelationList(asList(value).map(resolve))
}

function componentText(row: Row, field: string, subField: string): string {
	const component = row[field]
	if (!component || typeof component !== 'object') {
		return ''
	}
	const value = (component as Record<string, unknown>)[subField]
	return toPlainText(value)
}

/* -------------------------------------------------------------------------- */
/* Column definitions                                                         */
/* -------------------------------------------------------------------------- */

const USER_COLUMNS: ExportColumn[] = [
	{ header: 'cId', value: (row) => toPlainText(row.cId) },
	{ header: 'username', value: (row) => toPlainText(row.username) },
	{ header: 'email', value: (row) => toPlainText(row.email) },
	{ header: 'confirmed', value: (row) => toBooleanText(row.confirmed) },
	{ header: 'blocked', value: (row) => toBooleanText(row.blocked) },
	{ header: 'role', value: (row) => relationCell(roleDisplayName(row.role)) },
	{ header: 'firstName', value: (row) => toPlainText(row.firstName) },
	{ header: 'lastName', value: (row) => toPlainText(row.lastName) },
	{ header: 'address1', value: (row) => toPlainText(row.address1) },
	{ header: 'address2', value: (row) => toPlainText(row.address2) },
	{ header: 'zip', value: (row) => toPlainText(row.zip) },
	{ header: 'city', value: (row) => toPlainText(row.city) },
	{ header: 'phone', value: (row) => toPlainText(row.phone) },
	{ header: 'sex', value: (row) => toPlainText(row.sex) },
	{ header: 'dateOfBirth', value: (row) => toDateString(row.dateOfBirth) },
	{ header: 'dateOfDeath', value: (row) => toDateString(row.dateOfDeath) },
	{ header: 'cFlagAccess', value: (row) => toBooleanText(row.cFlagAccess) },
	{ header: 'memberSince', value: (row) => toDateString(row.memberSince) },
	{ header: 'cancellationOn', value: (row) => toDateString(row.cancellationOn) },
	{ header: 'cancellationDueDate', value: (row) => toDateString(row.cancellationDueDate) },
	{ header: 'membershipNumber', value: (row) => toPlainText(row.membershipNumber) },
	{ header: 'region', value: (row) => toPlainText(row.region) },
	{ header: 'countryCode', value: (row) => toPlainText(row.countryCode) },
	{ header: 'cEmail', value: (row) => toPlainText(row.cEmail) },
	{ header: 'publishMyData', value: (row) => toBooleanText(row.publishMyData) },
	{ header: 'breeders', value: (row) => relationListCell(row.breeders, breederDisplayName) },
	{ header: 'user_groups', value: (row) => relationListCell(row.user_groups, userGroupDisplayName) },
	{ header: 'forms', value: (row) => relationListCell(row.forms, formDisplayName) },
	{ header: 'deckrueden_info', value: (row) => relationCell(breederDisplayName(row.deckrueden_info)) },
]

const DOG_COLUMNS: ExportColumn[] = [
	{ header: 'cId', value: (row) => toPlainText(row.cId) },
	{ header: 'givenName', value: (row) => toPlainText(row.givenName) },
	{ header: 'fullKennelName', value: (row) => toPlainText(row.fullKennelName) },
	{ header: 'dateOfBirth', value: (row) => toDateString(row.dateOfBirth) },
	{ header: 'dateOfDeath', value: (row) => toDateString(row.dateOfDeath) },
	{ header: 'microchipNo', value: (row) => toPlainText(row.microchipNo) },
	{ header: 'sex', value: (row) => toPlainText(row.sex) },
	{ header: 'color', value: (row) => toPlainText(row.color) },
	{ header: 'owner', value: (row) => relationCell(userDisplayName(row.owner)) },
	{ header: 'mother', value: (row) => relationCell(dogDisplayName(row.mother)) },
	{ header: 'father', value: (row) => relationCell(dogDisplayName(row.father)) },
	{ header: 'cBreederId', value: (row) => toPlainText(row.cBreederId) },
	{ header: 'cOwnerId', value: (row) => toPlainText(row.cOwnerId) },
	{ header: 'Exhibitions', value: (row) => toPlainText(row.Exhibitions) },
	{ header: 'BreedSurvey', value: (row) => toPlainText(row.BreedSurvey) },
	{ header: 'breeder', value: (row) => relationCell(breederDisplayName(row.breeder)) },
	{ header: 'cFertile', value: (row) => toBooleanText(row.cFertile) },
	{ header: 'cStudBookNumber', value: (row) => toPlainText(row.cStudBookNumber) },
	{ header: 'cStudBookNumberFather', value: (row) => toPlainText(row.cStudBookNumberFather) },
	{ header: 'cStudBookNumberMother', value: (row) => toPlainText(row.cStudBookNumberMother) },
	{ header: 'Disabled', value: (row) => toBooleanText(row.Disabled) },
	{ header: 'SOD1', value: (row) => toPlainText(row.SOD1) },
	{ header: 'HD', value: (row) => toPlainText(row.HD) },
	{ header: 'Genprofil', value: (row) => toBooleanText(row.Genprofil) },
	{ header: 'EyesCheck', value: (row) => toBooleanText(row.EyesCheck) },
	{ header: 'HeartCheck', value: (row) => toBooleanText(row.HeartCheck) },
	{ header: 'ColorCheck', value: (row) => toBooleanText(row.ColorCheck) },
]

const BREEDER_COLUMNS: ExportColumn[] = [
	{ header: 'cId', value: (row) => toPlainText(row.cId) },
	{ header: 'kennelName', value: (row) => toPlainText(row.kennelName) },
	{ header: 'isActive', value: (row) => toBooleanText(row.IsActive) },
	{ header: 'Disable', value: (row) => toBooleanText(row.Disable) },
	{ header: 'Address.FullName', value: (row) => componentText(row, 'Address', 'FullName') },
	{ header: 'Address.Address1', value: (row) => componentText(row, 'Address', 'Address1') },
	{ header: 'Address.Address2', value: (row) => componentText(row, 'Address', 'Address2') },
	{ header: 'Address.CountryCode', value: (row) => componentText(row, 'Address', 'CountryCode') },
	{ header: 'Address.Zip', value: (row) => componentText(row, 'Address', 'Zip') },
	{ header: 'Address.City', value: (row) => componentText(row, 'Address', 'City') },
	{ header: 'BreederEmail', value: (row) => toPlainText(row.BreederEmail) },
	{ header: 'owner_members', value: (row) => relationListCell(row.owner_members, userDisplayName) },
	{ header: 'BreederRole', value: (row) => toPlainText(row.BreederRole) },
	{ header: 'HasNoDogsAvailable', value: (row) => toBooleanText(row.HasNoDogsAvailabe) },
	{ header: 'Phone', value: (row) => toPlainText(row.Phone) },
	{ header: 'cBreederEmail', value: (row) => toPlainText(row.cBreederEmail) },
	{ header: 'cPhone', value: (row) => toPlainText(row.cPhone) },
]

function buildCsv(columns: ExportColumn[], rows: Row[]): string {
	const lines = [
		columns.map((column) => quoteCell(column.header)).join(','),
		...rows.map((row) =>
			columns.map((column) => quoteCell(column.value(row))).join(','),
		),
	]
	return `${lines.join('\n')}\n`
}

/* -------------------------------------------------------------------------- */
/* Per-collection export                                                      */
/* -------------------------------------------------------------------------- */

interface CollectionSpec {
	step: ExportStep
	uid: string
	columns: ExportColumn[]
	populate: Record<string, unknown>
	fileName: string
	countsKey: 'users' | 'dogs' | 'breeders'
}

const COLLECTIONS: CollectionSpec[] = [
	{
		step: 'users',
		uid: USER_UID,
		columns: USER_COLUMNS,
		populate: {
			role: { fields: ['name'] },
			breeders: { fields: ['kennelName', 'cId'] },
			user_groups: { fields: ['Name', 'key'] },
			forms: { fields: ['Name'] },
			deckrueden_info: { fields: ['kennelName', 'cId'] },
		},
		fileName: 'users.csv',
		countsKey: 'users',
	},
	{
		step: 'dogs',
		uid: DOG_UID,
		columns: DOG_COLUMNS,
		populate: {
			owner: {
				fields: ['DisplayName', 'firstName', 'lastName', 'email', 'username', 'cId'],
			},
			mother: { fields: ['givenName', 'fullKennelName', 'cId'] },
			father: { fields: ['givenName', 'fullKennelName', 'cId'] },
			breeder: { fields: ['kennelName', 'cId'] },
		},
		fileName: 'dogs.csv',
		countsKey: 'dogs',
	},
	{
		step: 'breeders',
		uid: BREEDER_UID,
		columns: BREEDER_COLUMNS,
		populate: {
			owner_members: {
				fields: ['DisplayName', 'firstName', 'lastName', 'email', 'username', 'cId'],
			},
		},
		fileName: 'breeder.csv',
		countsKey: 'breeders',
	},
]

async function countDocuments(strapi: Core.Strapi, uid: string): Promise<number> {
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	const total = await strapi.documents(uid as any).count({})
	return typeof total === 'number' ? total : 0
}

function snapshot(): ExportStatus {
	const finished = job.phase === 'done' || job.phase === 'error'
	return {
		phase: job.phase,
		users: { ...job.users },
		dogs: { ...job.dogs },
		breeders: { ...job.breeders },
		fileName: finished ? job.fileName : null,
		error: job.error,
		durationMs: finished ? job.durationMs : null,
	}
}

async function runExport(strapi: Core.Strapi) {
	const startedAt = Date.now()

	try {
		const entries: ZipEntry[] = []

		for (const collection of COLLECTIONS) {
			throwIfCancelled()
			job.phase = collection.step
			const counts = job[collection.countsKey]
			const total = await countDocuments(strapi, collection.uid)
			counts.total = total
			counts.processed = 0
			strapi.log.info(`txt-export: ${collection.step} ${total} Datensätze`)

			const rows: Row[] = []
			let page = 1
			while (true) {
				throwIfCancelled()
				const result = await findDocumentsPage<Row>(strapi, collection.uid, {
					populate: collection.populate,
					sort: SORT,
					page,
					pageSize: PAGE_SIZE,
				})
				rows.push(...result.results)
				counts.processed = rows.length
				if (page >= result.pagination.pageCount || result.results.length === 0) {
					break
				}
				page += 1
				await yieldToEventLoop()
			}

			const csv = buildCsv(collection.columns, rows)
			entries.push({ name: collection.fileName, data: csv })
			strapi.log.info(`txt-export: ${collection.step} abgeschlossen (${rows.length} Zeilen)`)
		}

		job.phase = 'done'
		zipBuffer = buildZip(entries, new Date())
		job.fileName = createFileName()
		job.durationMs = Date.now() - startedAt
		strapi.log.info(
			`txt-export: ZIP fertig (${zipBuffer.length} Bytes), file=${job.fileName}`,
		)
	} catch (error) {
		if (isExportCancelled(error)) {
			job.phase = 'error'
			job.error = 'Export abgebrochen.'
			strapi.log.info('txt-export: abgebrochen')
			return
		}
		const message = describeError(error)
		job.phase = 'error'
		job.error = message
		strapi.log.error(`txt-export: fehlgeschlagen: ${message}`)
	} finally {
		cancelRequested = false
		running = false
	}
}

const service = ({ strapi }: { strapi: Core.Strapi }) => ({
	startExport() {
		if (running) {
			return { started: false as const, reason: 'running' as const, status: snapshot() }
		}
		cancelRequested = false
		running = true
		job = { ...idleJob(), phase: 'users' }
		zipBuffer = null
		void runExport(strapi)
		return { started: true as const, reason: null, status: snapshot() }
	},

	abortExport() {
		if (!running) {
			return { aborted: false as const, status: snapshot() }
		}
		cancelRequested = true
		return { aborted: true as const, status: snapshot() }
	},

	getStatus(): ExportStatus {
		return snapshot()
	},

	getZip(): { fileName: string; buffer: Buffer } | null {
		if ((job.phase !== 'done' && job.phase !== 'error') || !zipBuffer || !job.fileName) {
			return null
		}
		return { fileName: job.fileName, buffer: zipBuffer }
	},
})

export default service
