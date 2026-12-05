/**
 * Briefkopf des Mitgliedsantrags aus einer RegionalUnit.
 *
 * Die Anschrift, an die der unterschriebene Antrag gesendet wird,
 * stammt primär von der Schriftführung (Secretary) der gewählten
 * Ortsgruppe: Name, Straße, PLZ/Ort, Telefon, Email1.
 * Solange dort einzelne Werte fehlen, greift das bisherige
 * Fallback über Ortsgruppe/Regionalgruppe (CFO, dann CEO).
 */

export interface RegionalUnitPerson {
	name: string | null
	street: string | null
	zipCity: string | null
	phone: string | null
	email1: string | null
	email2: string | null
}

export interface RegionalUnitCommunity {
	documentId: string
	name: string | null
	street: string | null
	zipCode: string | null
	city: string | null
	ceo: RegionalUnitPerson | null
	cfo: RegionalUnitPerson | null
	secretary: RegionalUnitPerson | null
}

export interface RegionalUnit {
	documentId: string
	name: string
	communities: RegionalUnitCommunity[]
	ceo: RegionalUnitPerson | null
	cfo: RegionalUnitPerson | null
	secretary: RegionalUnitPerson | null
}

/** Werte für die obersten Platzhalter der DOCX-Vorlage. */
export interface RegionalUnitHeader {
	headline: string
	name: string
	street: string
	zipCity: string
	phone: string
	email1: string
	email2: string
	antragFuer: string
}

function clean(value: string | null | undefined): string {
	return value?.trim() ?? ''
}

function joinLines(values: string[]): string {
	return values.filter((value) => value !== '').join('\n')
}

/** Erster nicht-leerer Wert (geputzt) der übergebenen Kandidaten. */
function pick(
	...values: Array<string | null | undefined>
): string {
	for (const value of values) {
		const cleaned = clean(value)
		if (cleaned !== '') {
			return cleaned
		}
	}
	return ''
}

/**
 * Zweite, vom primären Email1 verschiedene E-Mail-Adresse aus einer
 * Kandidatenliste (z. B. Email2 des Sekretariats, dann CEO), sonst ''.
 */
function pickEmail(
	exclude: string,
	...values: Array<string | null | undefined>
): string {
	for (const value of values) {
		const cleaned = clean(value)
		if (cleaned !== '' && cleaned !== exclude) {
			return cleaned
		}
	}
	return ''
}

function zipCity(community: RegionalUnitCommunity): string {
	return [clean(community.zipCode), clean(community.city)]
		.filter((part) => part !== '')
		.join(' ')
}

export function buildRegionalUnitHeader(unit: RegionalUnit): RegionalUnitHeader {
	const secretary = unit.secretary
	const communityNames = unit.communities
		.map((community) => clean(community.name))
		.filter((name) => name !== '')
	const email1 = pick(secretary?.email1, unit.cfo?.email1, unit.cfo?.email2)
	const email2 = pickEmail(
		email1,
		secretary?.email2,
		unit.ceo?.email1,
		unit.ceo?.email2,
	)
	return {
		headline: clean(unit.name),
		name: clean(secretary?.name) || joinLines(communityNames),
		street: clean(secretary?.street) ||
			joinLines(
				unit.communities.map((community) => clean(community.street)),
			),
		zipCity: clean(secretary?.zipCity) || joinLines(unit.communities.map(zipCity)),
		phone: pick(secretary?.phone, unit.cfo?.phone, unit.ceo?.phone),
		email1,
		email2,
		antragFuer: communityNames.join(', ') || clean(unit.name),
	}
}

/**
 * Briefkopf für genau eine gewählte Ortsgruppe.
 * Die Sende-Adresse wird primär aus dem Secretary-Kontakt der
 * Ortsgruppe gebildet (Name, Straße, PLZ/Ort, Telefon, E-Mail);
 * fehlende Einzelwerte fallen auf die Ortsgruppe bzw. die
 * Regionalgruppe (CFO, dann CEO) zurück.
 */
export function buildLocalCommunityHeader(
	unit: RegionalUnit,
	community: RegionalUnitCommunity,
): RegionalUnitHeader {
	const secretary = community.secretary
	const communityName = clean(community.name)
	const name = pick(secretary?.name, communityName)
	const email1 = pick(
		secretary?.email1,
		community.cfo?.email1,
		community.cfo?.email2,
		unit.cfo?.email1,
		unit.cfo?.email2,
	)
	const email2 = pickEmail(
		email1,
		secretary?.email2,
		community.ceo?.email1,
		community.ceo?.email2,
		unit.secretary?.email2,
		unit.ceo?.email1,
	)
	return {
		headline: clean(unit.name),
		name,
		street: pick(secretary?.street, community.street),
		zipCity: pick(secretary?.zipCity, zipCity(community)),
		phone: pick(
			secretary?.phone,
			community.cfo?.phone,
			community.ceo?.phone,
			unit.cfo?.phone,
			unit.ceo?.phone,
		),
		email1,
		email2,
		antragFuer: communityName || clean(unit.name),
	}
}
