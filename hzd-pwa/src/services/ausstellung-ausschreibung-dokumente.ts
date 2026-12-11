import Docxtemplater from 'docxtemplater';
import PizZip from 'pizzip';
import { convertOfficeDocumentToPdf } from '@/lib/gotenberg';
import { ladeVorlageAusstellungAusschreibung } from '@/lib/server/koerung-ausschreibung-vorlage';
import { serverLog } from '@/lib/server-only';
import {
  formatMeldeschluss,
  formatUhrzeit,
} from '@/services/koerung-ausschreibung-dokumente';
import type { AusstellungAusschreibungFormData } from '@/types/ausstellung-ausschreibung-form';

/**
 * HZD-Ausstellung-Ausschreibung – Template-basierter Dokument-Generator.
 *
 * Vorlage: Strapi > PWA Settings > VorlageAusschreibungAusstellung.
 * Platzhalter in {{…}}, Zeilenumbrüche in den Textareas bleiben erhalten.
 */

export const DATEINAME = 'Ausschreibung-HZD-Ausstellung';

export interface AusstellungAusschreibungTemplateModel {
  Datum: string;
  Uhrzeit_Beginn: string;
  Uhrzeit_Einlass: string;
  Ort_1: string;
  Ort_2: string;
  Ort_3: string;
  Navi_Koordinaten: string;
  Sonderleitung_1: string;
  Sonderleitung_2: string;
  Sonderleitung_3: string;
  Sonderleitung_4: string;
  Sonderleitung_5: string;
  Ringpersonal: string;
  Meldeschluss_Datum: string;
  Bankverbindung_1: string;
  Bankverbindung_2: string;
  Bankverbindung_3: string;
  Wegbeschreibung: string;
  Unterkunft: string;
}

export function buildAusstellungAusschreibungModel(
  data: AusstellungAusschreibungFormData,
): AusstellungAusschreibungTemplateModel {
  const t = (value: string | undefined): string => value?.trim() ?? '';

  return {
    Datum: formatMeldeschluss(t(data.datum)),
    Uhrzeit_Beginn: formatUhrzeit(data.beginn),
    Uhrzeit_Einlass: formatUhrzeit(data.einlass),
    Ort_1: t(data.ort1),
    Ort_2: t(data.ort2),
    Ort_3: t(data.ort3),
    Navi_Koordinaten: t(data.naviKoordinaten),
    Sonderleitung_1: t(data.sonderleitung1),
    Sonderleitung_2: t(data.sonderleitung2),
    Sonderleitung_3: t(data.sonderleitung3),
    Sonderleitung_4: t(data.sonderleitung4),
    Sonderleitung_5: t(data.sonderleitung5),
    Ringpersonal: t(data.ringpersonal),
    Meldeschluss_Datum: formatMeldeschluss(data.meldeschluss),
    Bankverbindung_1: t(data.bankverbindung1),
    Bankverbindung_2: t(data.bankverbindung2),
    Bankverbindung_3: t(data.bankverbindung3),
    Wegbeschreibung: t(data.wegbeschreibung),
    Unterkunft: t(data.unterkunft),
  };
}

export function renderAusstellungAusschreibungDocx(
  vorlage: Buffer,
  model: AusstellungAusschreibungTemplateModel,
): Buffer {
  const zip = new PizZip(vorlage.toString('base64'), { base64: true });
  const doc = new Docxtemplater(zip, {
    nullGetter: () => '',
    delimiters: { start: '{{', end: '}}' },
    linebreaks: true,
  });
  doc.render(model);

  return doc.getZip().generate({
    type: 'nodebuffer',
    compression: 'DEFLATE',
  });
}

export interface GenerierteDokumente {
  docx: ArrayBuffer;
  pdf: ArrayBuffer;
}

class AusstellungAusschreibungDokumenteService {
  async createDokumente(
    data: AusstellungAusschreibungFormData,
    userJwt: string | null = null,
  ): Promise<GenerierteDokumente> {
    serverLog('HZD-Ausstellung-Ausschreibung: lade Vorlage aus Strapi');

    const vorlage = await ladeVorlageAusstellungAusschreibung(userJwt);
    const model = buildAusstellungAusschreibungModel(data);
    const docxBuffer = renderAusstellungAusschreibungDocx(vorlage, model);
    const pdfBuffer = await convertOfficeDocumentToPdf(
      docxBuffer,
      `${DATEINAME}.docx`,
    );

    serverLog(
      `HZD-Ausstellung-Ausschreibung erfolgreich erstellt ` +
        `(DOCX ${docxBuffer.length} Byte, PDF ${pdfBuffer.length} Byte)`,
    );

    return {
      docx: toArrayBuffer(docxBuffer),
      pdf: toArrayBuffer(pdfBuffer),
    };
  }
}

function toArrayBuffer(buffer: Buffer): ArrayBuffer {
  return buffer.buffer.slice(
    buffer.byteOffset,
    buffer.byteOffset + buffer.byteLength,
  ) as ArrayBuffer;
}

let ausstellungAusschreibungService:
  AusstellungAusschreibungDokumenteService | null = null;

export function getAusstellungAusschreibungService(): AusstellungAusschreibungDokumenteService {
  if (!ausstellungAusschreibungService) {
    ausstellungAusschreibungService =
      new AusstellungAusschreibungDokumenteService();
  }
  return ausstellungAusschreibungService;
}
