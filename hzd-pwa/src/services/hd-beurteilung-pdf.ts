import PizZip from 'pizzip';
import Docxtemplater from 'docxtemplater';
import { ladePwaSettingVorlage } from '@/lib/server/koerung-ausschreibung-vorlage';
import { convertOfficeDocumentToPdf } from '@/lib/gotenberg';
import { serverLog } from '@/lib/server-only';
import type { HdBeurteilungFormData } from '@/types/hd-beurteilung-form';

/**
 * HD-Beurteilung – Template-basierter PDF-Generator.
 *
 * Ablauf:
 *   1. DOCX-Vorlage aus dem Strapi-Backend laden (Single Collection
 *      'PWA Settings' > VorlageHdBeurteilung).
 *   2. docxtemplater-Platzhalter ({{hund_name}}, {{hund_geschlecht}}, …)
 *      mit Formulardaten befüllen.
 *   3. Ergebnis an den Gotenberg-Server (/forms/libreoffice/convert) senden,
 *      der die befüllte Datei per LibreOffice in PDF umwandelt.
 *
 * Die Vorlage kann in Word oder LibreOffice geöffnet und verfeinert werden;
 * vorhandene {{…}}-Platzhalter bitte erhalten, neue Platzhalter in derselben
 * Notation ergänzen und sie anschließend in buildHdBeurteilungModel pflegen.
 */

const VORLAGE_ATTRIBUT = 'VorlageHdBeurteilung';
const VORLAGE_LEER_MELDUNG =
  'Keine Vorlage für die HD-Beurteilung hinterlegt ' +
  '(Strapi > PWA Settings > VorlageHdBeurteilung ist leer).';
const GOTENBERG_FILENAME = 'HD-Beurteilung.docx';

/** Platzhaltermodell der DOCX-Vorlage. */
export interface HdBeurteilungTemplateModel {
  hund_name: string;
  hund_geschlecht: string;
  hund_fellfarbe: string;
  zuchtbuchnummer: string;
  chipnummer: string;
  eigentuemer_name: string;
  eigentuemer_strasse: string;
  eigentuemer_plz: string;
  eigentuemer_ort: string;
}

/** Baut das Platzhaltermodell aus den Formulardaten (leerere Felder bleiben leer). */
export function buildHdBeurteilungModel(
  data: HdBeurteilungFormData,
): HdBeurteilungTemplateModel {
  const t = (value: string | undefined) => value?.trim() ?? '';

  return {
    hund_name: t(data.hundName),
    hund_geschlecht: t(data.geschlecht),
    hund_fellfarbe: t(data.fellfarbe),
    zuchtbuchnummer: t(data.zuchtbuchnummer),
    chipnummer: t(data.chipnummer),
    eigentuemer_name: t(data.eigentuemerName),
    eigentuemer_strasse: t(data.eigentuemerStrasse),
    eigentuemer_plz: t(data.eigentuemerPlz),
    eigentuemer_ort: t(data.eigentuemerOrt),
  };
}

/** Liest die DOCX-Vorlage und ersetzt die {{…}}-Platzhalter. */
export function renderHdBeurteilungDocx(
  vorlage: Buffer,
  model: HdBeurteilungTemplateModel,
): Buffer {
  // docxtemplater 3.x erwartet im Konstruktor ein Zip-Objekt (PizZip),
  // keinen rohen Buffer (würde mit "You passed a Buffer…" werfen).
  const zip = new PizZip(vorlage.toString('base64'), { base64: true });

  // docxtemplater 3.x defaultet auf einfache {…}-Delimiters; die Vorlage
  // nutzt {{Platzhalter}} → Delimiter ausdrücklich setzen.
  const doc = new Docxtemplater(zip, {
    nullGetter: () => '',
    delimiters: { start: '{{', end: '}}' },
  });
  doc.render(model);

  // PizZip.generate liefert synchron den fertigen Buffer (Node).
  // DEFLATE, sonst bleiben eingebettete Bilder der Strapi-Vorlage
  // unkomprimiert und die DOCX wird unnötig groß.
  return doc.getZip().generate({
    type: 'nodebuffer',
    compression: 'DEFLATE',
  });
}

class HdBeurteilungPdfService {
  /** Erzeugt die HD-Beurteilung als PDF (ArrayBuffer). */
  async createPdf(
    data: HdBeurteilungFormData,
    userJwt: string | null = null,
  ): Promise<ArrayBuffer> {
    serverLog(`HD-Beurteilung PDF (Strapi-Vorlage + Gotenberg): Hund ${data.hundName}`);

    const vorlage = await ladePwaSettingVorlage(
      VORLAGE_ATTRIBUT,
      VORLAGE_LEER_MELDUNG,
      userJwt,
    );
    const model = buildHdBeurteilungModel(data);
    const docxBuffer = renderHdBeurteilungDocx(vorlage, model);
    const pdfBuffer = await convertOfficeDocumentToPdf(
      docxBuffer,
      GOTENBERG_FILENAME,
    );

    serverLog(`HD-Beurteilung PDF erfolgreich erstellt (${pdfBuffer.length} Byte)`);
    // Node-Buffers liegen auf einem ArrayBuffer (SharedArrayBuffer ist hier ausgeschlossen) →
    // exakten, eigenen ArrayBuffer an die Route zurückgeben.
    return pdfBuffer.buffer.slice(
      pdfBuffer.byteOffset,
      pdfBuffer.byteOffset + pdfBuffer.byteLength,
    ) as ArrayBuffer;
  }
}

let hdBeurteilungPdfService: HdBeurteilungPdfService | null = null;

export function getHdBeurteilungPdfService(): HdBeurteilungPdfService {
  if (!hdBeurteilungPdfService) {
    hdBeurteilungPdfService = new HdBeurteilungPdfService();
  }
  return hdBeurteilungPdfService;
}
