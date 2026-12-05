/**
 * Briefkopf des Mitgliedsantrags aus einer RegionalUnit.
 *
 * Die Anschrift, an die der unterschriebene Antrag gesendet wird,
 * stammt ausschließlich von der Schriftführung (Secretary) der
 * gewählten Ortsgruppe: Name, Street, ZipCity, Phone, Email1.
 * Felder von CFO oder CEO werden bewusst nicht verwendet.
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

function headerFromSecretary(
	secretary: RegionalUnitPerson | null | undefined,
	headline: string,
	antragFuer: string,
): RegionalUnitHeader {
	const person = secretary ?? null
	return {
		headline,
		name: clean(person?.name),
		street: clean(person?.street),
		zipCity: clean(person?.zipCity),
		phone: clean(person?.phone),
		email1: clean(person?.email1),
		// Email2 wird beim Ortsgruppen-Mitgliedsantrag nicht verwendet.
		email2: '',
		antragFuer,
	}
}

export function buildRegionalUnitHeader(unit: RegionalUnit): RegionalUnitHeader {
	const communityNames = unit.communities
		.map((community) => clean(community.name))
		.filter((name) => name !== '')
	return headerFromSecretary(
		unit.secretary,
		clean(unit.name),
		communityNames.join(', ') || clean(unit.name),
	)
}

/**
 * Briefkopf für genau eine gewählte Ortsgruppe.
 * Die Sende-Adresse stammt ausschließlich vom Secretary-Kontakt
 * der gewählten LocalCommunity; ist dort kein Secretary hinterlegt,
 * greift der Secretary der übergeordneten Regionalgruppe.
 * CFO/CEO-Daten werden nicht eingesetzt.
 */
export function buildLocalCommunityHeader(
	unit: RegionalUnit,
	community: RegionalUnitCommunity,
): RegionalUnitHeader {
	return headerFromSecretary(
		community.secretary ?? unit.secretary,
		clean(unit.name),
		clean(community.name) || clean(unit.name),
	)
}
