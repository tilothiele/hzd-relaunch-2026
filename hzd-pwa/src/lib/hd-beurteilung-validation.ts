// Gemeinsame Validierung für die HD-Beurteilung (Frontend + API).
// Pflicht: Name des Hundes, Geschlecht, Fellfarbe, Zuchtbuchnummer, Chipnummer.
// Optional: Eigentümer (Name + Anschrift). Die PLZ der (optionalen)
// Eigentümer-Anschrift muss, wenn eingegeben, 5-stellig sein –
// gleiche PLZ-Regel wie beim SEPA-Lastschriftmandat.
import type { HdBeurteilungFormData } from '../types/hd-beurteilung-form';

export type HdBeurteilungErrorKey =
  | 'hundName'
  | 'geschlecht'
  | 'fellfarbe'
  | 'zuchtbuchnummer'
  | 'chipnummer'
  | 'eigentuemerPlz';

export type HdBeurteilungErrors = Partial<Record<HdBeurteilungErrorKey, string>>;

/** Gleiche PLZ-Regel wie beim SEPA-Lastschriftmandat (5-stellig) */
function isValidPlz(plz: string): boolean {
  return /^\d{5}$/.test(plz);
}

export function validateHdBeurteilungFormData(
  data: HdBeurteilungFormData,
): { isValid: boolean; errors: HdBeurteilungErrors } {
  const errors: HdBeurteilungErrors = {};

  if (!data.hundName || data.hundName.trim() === '') {
    errors.hundName = 'Name des Hundes ist erforderlich';
  }

  if (!data.geschlecht) {
    errors.geschlecht = 'Bitte Geschlecht auswählen';
  }

  if (!data.fellfarbe) {
    errors.fellfarbe = 'Bitte Fellfarbe auswählen';
  }

  if (!data.zuchtbuchnummer || data.zuchtbuchnummer.trim() === '') {
    errors.zuchtbuchnummer = 'Zuchtbuchnummer ist erforderlich';
  }

  if (!data.chipnummer || data.chipnummer.trim() === '') {
    errors.chipnummer = 'Chipnummer ist erforderlich';
  }

  // Eigentümer-Adresse ist optional; die PLZ (falls ausgefüllt) muss 5-stellig sein –
  // nur prüfen, wenn überhaupt ein Feld der Eigentümerdaten gesetzt ist.
  const adresseAusgefuehlt = Boolean(
    (data.eigentuemerName ?? '').trim() !== '' ||
      (data.eigentuemerStrasse ?? '').trim() !== '' ||
      (data.eigentuemerPlz ?? '').trim() !== '' ||
      (data.eigentuemerOrt ?? '').trim() !== '',
  );
  const plz = (data.eigentuemerPlz ?? '').trim();
  if (adresseAusgefuehlt && plz !== '' && !isValidPlz(plz)) {
    errors.eigentuemerPlz = 'PLZ muss 5-stellig sein';
  }

  return { isValid: Object.keys(errors).length === 0, errors };
}
