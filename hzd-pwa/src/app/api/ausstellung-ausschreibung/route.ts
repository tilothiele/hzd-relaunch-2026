import { NextRequest, NextResponse } from 'next/server';
import { getStrapiJwtFromRequest } from '@/lib/auth-cookie';
import {
  validateAusstellungAusschreibung,
  type AusstellungAusschreibungErrors,
} from '@/lib/ausstellung-ausschreibung-validation';
import {
  DATEINAME,
  getAusstellungAusschreibungService,
} from '@/services/ausstellung-ausschreibung-dokumente';
import type { AusstellungAusschreibungFormData } from '@/types/ausstellung-ausschreibung-form';

export const dynamic = 'force-dynamic';

const DOCX_MIME =
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

interface DokuMetadaten {
  filename: string;
  mimeType: string;
  base64: string;
}

/**
 * POST /api/ausstellung-ausschreibung
 * Erzeugt die HZD-Ausstellung-Ausschreibung (DOCX + PDF).
 *
 * Body: { formData: AusstellungAusschreibungFormData }
 */
export async function POST(request: NextRequest) {
  let data: AusstellungAusschreibungFormData | undefined;
  try {
    const body = (await request.json()) as {
      formData?: AusstellungAusschreibungFormData;
    };
    data = body?.formData;
  } catch {
    data = undefined;
  }

  if (!data || typeof data !== 'object') {
    return NextResponse.json(
      { success: false, message: 'FormData ist erforderlich' },
      { status: 400 },
    );
  }

  const validation = validateAusstellungAusschreibung(data);
  if (!validation.isValid) {
    return NextResponse.json(
      {
        success: false,
        message: 'Validierungsfehler',
        errors: validation.errors,
      } satisfies {
        success: false;
        message: string;
        errors: AusstellungAusschreibungErrors;
      },
      { status: 400 },
    );
  }

  try {
    const userJwt = getStrapiJwtFromRequest(request);
    const service = getAusstellungAusschreibungService();
    const { docx, pdf } = await service.createDokumente(data, userJwt);

    console.log('HZD-Ausstellung-Ausschreibung erstellt', {
      datum: data.datum,
      timestamp: new Date().toISOString(),
    });

    const dokumente: { docx: DokuMetadaten; pdf: DokuMetadaten } = {
      docx: {
        filename: `${DATEINAME}.docx`,
        mimeType: DOCX_MIME,
        base64: Buffer.from(new Uint8Array(docx)).toString('base64'),
      },
      pdf: {
        filename: `${DATEINAME}.pdf`,
        mimeType: 'application/pdf',
        base64: Buffer.from(new Uint8Array(pdf)).toString('base64'),
      },
    };

    return NextResponse.json({ success: true, dokumente });
  } catch (error) {
    const meldung = error instanceof Error ? error.message : String(error);
    console.error(
      'Fehler bei der HZD-Ausstellung-Ausschreibung generierung:',
      error,
    );

    const status = /Gotenberg|Strapi|Vorlage|leer/i.test(meldung) ? 502 : 500;

    return NextResponse.json(
      { success: false, message: meldung },
      { status },
    );
  }
}
