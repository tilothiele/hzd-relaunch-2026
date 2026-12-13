import { NextRequest, NextResponse } from 'next/server'
import { getStrapiJwtFromRequest } from '@/lib/auth-cookie'
import { deleteEntity, fetchMe } from '@/lib/strapi/api'
import { fetchStrapiServer } from '@/lib/server/strapi-client'
import {
	extractStrapiList,
	extractStrapiPagination,
	extractStrapiSingle,
} from '@/lib/strapi/normalize'

export const dynamic = 'force-dynamic'

type RouteContext = {
	params: Promise<{ documentId: string }>
}

type DeleteMode = 'instances' | 'all'

interface StoredForm {
	documentId?: string
	loeschempfehlung?: string | null
	event_admins?: Array<{ documentId?: string | null }> | null
}

function calendarToday(now = new Date()): string {
	const month = String(now.getMonth() + 1).padStart(2, '0')
	const day = String(now.getDate()).padStart(2, '0')
	return `${now.getFullYear()}-${month}-${day}`
}

function isLoeschempfehlungInPast(value: unknown): boolean {
	if (typeof value !== 'string') {
		return false
	}
	const match = /^(\d{4}-\d{2}-\d{2})/.exec(value.trim())
	if (!match) {
		return false
	}
	return match[1] < calendarToday()
}

function readApiToken(): string | null {
	const token = process.env.STRAPI_API_TOKEN?.trim()
	return token ? token : null
}

async function listInstanceDocumentIds(
	formDocumentId: string,
	token: string,
): Promise<string[]> {
	const ids: string[] = []
	let page = 1
	let pageCount = 1

	while (page <= pageCount) {
		const query = new URLSearchParams()
		query.set('filters[form][documentId][$eq]', formDocumentId)
		query.set('fields[0]', 'documentId')
		query.set('pagination[page]', String(page))
		query.set('pagination[pageSize]', '100')
		const payload = await fetchStrapiServer<unknown>(
			'form-instances',
			query,
			{ token },
		)
		const items = extractStrapiList<{ documentId?: string }>(payload)
		for (const item of items) {
			if (item.documentId) {
				ids.push(item.documentId)
			}
		}
		pageCount = extractStrapiPagination(payload)?.pageCount ?? page
		page += 1
	}

	return ids
}

export async function POST(request: NextRequest, context: RouteContext) {
	const { documentId } = await context.params
	const jwt = getStrapiJwtFromRequest(request)
	const apiToken = readApiToken()

	if (!documentId) {
		return NextResponse.json(
			{ message: 'Formular nicht angegeben.' },
			{ status: 400 },
		)
	}
	if (!jwt) {
		return NextResponse.json(
			{ message: 'Nicht authentifiziert.' },
			{ status: 401 },
		)
	}
	if (!apiToken) {
		return NextResponse.json(
			{ message: 'Server-Konfiguration unvollständig.' },
			{ status: 500 },
		)
	}

	let mode: DeleteMode = 'instances'
	try {
		const body = await request.json() as { mode?: string }
		if (body.mode === 'all') {
			mode = 'all'
		} else if (body.mode === 'instances') {
			mode = 'instances'
		} else {
			return NextResponse.json(
				{ message: 'Unbekannte Löschaktion.' },
				{ status: 400 },
			)
		}
	} catch {
		return NextResponse.json(
			{ message: 'Unbekannte Löschaktion.' },
			{ status: 400 },
		)
	}

	try {
		const meResult = await fetchMe(jwt, { server: true })
		const userDocumentId = meResult.me?.documentId
		if (!userDocumentId) {
			return NextResponse.json(
				{ message: 'Nicht authentifiziert.' },
				{ status: 401 },
			)
		}

		const formQuery = new URLSearchParams()
		formQuery.set('populate[event_admins][fields][0]', 'documentId')
		const formPayload = await fetchStrapiServer<unknown>(
			`forms/${documentId}`,
			formQuery,
			{ token: apiToken },
		)
		const form = extractStrapiSingle<StoredForm>(formPayload)
		if (!form) {
			return NextResponse.json(
				{ message: 'Formular nicht gefunden.' },
				{ status: 404 },
			)
		}

		const isEventAdmin = (form.event_admins ?? []).some(
			(admin) => admin.documentId === userDocumentId,
		)
		if (!isEventAdmin) {
			return NextResponse.json(
				{ message: 'Nicht berechtigt, dieses Formular zu löschen.' },
				{ status: 403 },
			)
		}
		if (!isLoeschempfehlungInPast(form.loeschempfehlung)) {
			return NextResponse.json(
				{
					message: 'Löschen ist erst möglich, wenn die Löschempfehlung in der Vergangenheit liegt.',
				},
				{ status: 403 },
			)
		}

		const instanceIds = await listInstanceDocumentIds(documentId, apiToken)
		for (const instanceId of instanceIds) {
			await deleteEntity('form-instances', instanceId, {
				server: true,
				token: apiToken,
			})
		}

		if (mode === 'all') {
			await deleteEntity('forms', documentId, {
				server: true,
				token: apiToken,
			})
		}

		return NextResponse.json({
			deletedInstances: instanceIds.length,
			deletedForm: mode === 'all',
		})
	} catch (error) {
		const message = error instanceof Error
			? error.message
			: 'Löschen fehlgeschlagen.'
		return NextResponse.json({ message }, { status: 500 })
	}
}
