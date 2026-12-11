// Gemeinsame Validierung für die HZD-Ausstellung-Ausschreibung
// (Frontend + API). Pflichtfelder: Datum, Beginn, Einlass, Ort 1,
// Sonderleitung 1, Ringpersonal, Meldeschluss, Bankverbindung 1.
// Weitere Zeilen und die Textareas sind optional.
import type { AusstellungAusschreibungFormData } from '@/types/ausstellung-ausschreibung-form'

export type AusstellungAusschreibungErrorKey =
	keyof AusstellungAusschreibungFormData

export type AusstellungAusschreibungErrors = Partial<
	Record<AusstellungAusschreibungErrorKey, string>
>

export const FELD_LABELS: Record<AusstellungAusschreibungErrorKey, string> = {
	datum: 'Datum',
	beginn: 'Uhrzeit Beginn',
	einlass: 'Uhrzeit Einlass',
	ort1: 'Ort 1',
	ort2: 'Ort 2',
	ort3: 'Ort 3',
	naviKoordinaten: 'Navi-Koordinaten',
	sonderleitung1: 'Sonderleitung 1',
	sonderleitung2: 'Sonderleitung 2',
	sonderleitung3: 'Sonderleitung 3',
	sonderleitung4: 'Sonderleitung 4',
	sonderleitung5: 'Sonderleitung 5',
	ringpersonal: 'Ringpersonal',
	meldeschluss: 'Meldeschluss',
	bankverbindung1: 'Bankverbindung 1',
	bankverbindung2: 'Bankverbindung 2',
	bankverbindung3: 'Bankverbindung 3',
	wegbeschreibung: 'Wegbeschreibung',
	unterkunft: 'Unterkunft',
}

export const PF_PFLICHTFELDER: AusstellungAusschreibungErrorKey[] = [
	'datum',
	'beginn',
	'einlass',
	'ort1',
	'sonderleitung1',
	'ringpersonal',
	'meldeschluss',
	'bankverbindung1',
]

const DATUM_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const UHRZEIT_PATTERN = /^\d{1,2}:\d{2}(:\d{2})?$/

function istGueltigesDatum(wert: string): boolean {
	return DATUM_PATTERN.test(wert) && !Number.isNaN(Date.parse(wert))
}

function istGueltigeUhrzeit(wert: string): boolean {
	const stunden = Number(wert.slice(0, wert.indexOf(':')))
	return UHRZEIT_PATTERN.test(wert) && stunden >= 0 && stunden <= 23
}

export function validateAusstellungAusschreibung(
	data: AusstellungAusschreibungFormData,
): { isValid: boolean; errors: AusstellungAusschreibungErrors } {
	const errors: AusstellungAusschreibungErrors = {}

	for (const feld of PF_PFLICHTFELDER) {
		if (typeof data[feld] !== 'string' || data[feld].trim() === '') {
			errors[feld] = `${FELD_LABELS[feld]} ist erforderlich`
		}
	}

	if (!errors.datum && !istGueltigesDatum(data.datum)) {
		errors.datum = 'Datum muss ein gültiges Datum sein'
	}
	if (!errors.meldeschluss && !istGueltigesDatum(data.meldeschluss)) {
		errors.meldeschluss = 'Meldeschluss muss ein gültiges Datum sein'
	}
	if (!errors.beginn && !istGueltigeUhrzeit(data.beginn)) {
		errors.beginn = 'Beginn muss eine gültige Uhrzeit sein'
	}
	if (!errors.einlass && !istGueltigeUhrzeit(data.einlass)) {
		errors.einlass = 'Einlass muss eine gültige Uhrzeit sein'
	}

	return { isValid: Object.keys(errors).length === 0, errors }
}
