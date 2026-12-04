// Formularfelder für die HD-Beurteilung (/hd-beurteilung)

/** Geschlecht des Hundes (Dropdown-Werte, ohne 'Bitte wählen') */
export const HD_BEURTEILUNG_GESCHLECHTER = ['Rüde', 'Hündin'] as const;
export type HdBeurteilungGeschlecht =
  (typeof HD_BEURTEILUNG_GESCHLECHTER)[number];

/** Fellfarbe des Hundes (Dropdown-Werte, ohne 'Bitte wählen') */
export const HD_BEURTEILUNG_FELLFARBEN = ['SM', 'S', 'B'] as const;
export type HdBeurteilungFellfarbe = (typeof HD_BEURTEILUNG_FELLFARBEN)[number];

export interface HdBeurteilungFormData {
  /** Name des Hundes – Pflicht */
  hundName: string;
  /** Geschlecht – Pflicht ('' = 'Bitte wählen' noch offen) */
  geschlecht: '' | HdBeurteilungGeschlecht;
  /** Fellfarbe – Pflicht ('' = 'Bitte wählen' noch offen) */
  fellfarbe: '' | HdBeurteilungFellfarbe;
  /** Zuchtbuchnummer – Pflicht */
  zuchtbuchnummer: string;
  /** Chipnummer – Pflicht */
  chipnummer: string;
  /** Eigentümer – Name (optional) */
  eigentuemerName: string;
  /** Eigentümer – Anschrift (optional) */
  eigentuemerStrasse: string;
  eigentuemerPlz: string;
  eigentuemerOrt: string;
}
