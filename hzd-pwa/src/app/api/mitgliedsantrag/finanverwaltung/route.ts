import { NextRequest, NextResponse } from 'next/server'
import {
	getFinanzverwaltungContact,
	FinanzverwaltungContact,
} from '@/lib/server/finanzverwaltung'

export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'

interface FinanzverwaltungResponse {
	region: string | null
	contact: FinanzverwaltungContact | null
}

export async function GET(request: NextRequest) {
	const region =
		request.nextUrl.searchParams.get('region')?.trim() || null

	if (!region) {
		return NextResponse.json({ error: 'Parameter "region" ist erforderlich.' }, { status: 400 })
	}

	try {
		const contact = await getFinanzverwaltungContact(region)
		return NextResponse.json({ region, contact } satisfies FinanzverwaltungResponse)
	} catch (error) {
		console.error('Fehler beim Laden der Finanzverwaltung:', error)
		return NextResponse.json(
			{ error: 'Finanzverwaltung konnte nicht geladen werden.' },
			{ status: 502 },
		)
	}
}
