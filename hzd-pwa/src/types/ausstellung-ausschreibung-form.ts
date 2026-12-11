// Formularfelder für die HZD-Ausstellung-Ausschreibung
// (/ausschreibungen-hzd-ausstellung)
//
// Die Feldnamen entsprechen den {{…}}-Platzhaltern der DOCX-Vorlage
// (Strapi > PWA Settings > VorlageAusschreibungAusstellung):
//
//   datum                  →  {{Datum}}
//   beginn                 →  {{Uhrzeit_Beginn}}
//   einlass                →  {{Uhrzeit_Einlass}}
//   ort1 … ort3            →  {{Ort_1}} … {{Ort_3}}
//   naviKoordinaten        →  {{Navi_Koordinaten}}
//   sonderleitung1 … 5     →  {{Sonderleitung_1}} … {{Sonderleitung_5}}
//   ringpersonal           →  {{Ringpersonal}}
//   meldeschluss           →  {{Meldeschluss_Datum}}
//   bankverbindung1 … 3    →  {{Bankverbindung_1}} … {{Bankverbindung_3}}
//   wegbeschreibung        →  {{Wegbeschreibung}}
//   unterkunft             →  {{Unterkunft}}

export interface AusstellungAusschreibungFormData {
	/** Ausstellungsdatum als ISO-Datum (JJJJ-MM-TT) */
	datum: string
	/** Beginn als Uhrzeit (HH:mm) */
	beginn: string
	/** Einlass als Uhrzeit (HH:mm) */
	einlass: string

	ort1: string
	ort2?: string
	ort3?: string
	naviKoordinaten?: string

	sonderleitung1: string
	sonderleitung2?: string
	sonderleitung3?: string
	sonderleitung4?: string
	sonderleitung5?: string

	ringpersonal: string

	/** Meldeschluss als ISO-Datum (JJJJ-MM-TT) */
	meldeschluss: string

	bankverbindung1: string
	bankverbindung2?: string
	bankverbindung3?: string

	wegbeschreibung?: string
	unterkunft?: string
}
