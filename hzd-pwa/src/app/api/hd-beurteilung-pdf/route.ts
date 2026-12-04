import { NextRequest, NextResponse } from 'next/server';
import { getStrapiJwtFromRequest } from '@/lib/auth-cookie';
import { validateHdBeurteilungFormData } from '@/lib/hd-beurteilung-validation';
import type { HdBeurteilungFormData } from '@/types/hd-beurteilung-form';
import { getHdBeurteilungPdfService } from '@/services/hd-beurteilung-pdf';

export const dynamic = 'force-dynamic';

/**
 * POST /api/hd-beurteilung-pdf
 * Erzeugt die HD-Beurteilung als PDF.
 *
 * Die DOCX-Vorlage kommt aus Strapi > PWA Settings >
 * VorlageHdBeurteilung. Platzhalter werden befüllt und die Datei
 * per Gotenberg in PDF umgewandelt.
 *
 * Body: { formData: HdBeurteilungFormData }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = body?.formData as HdBeurteilungFormData | undefined;

    if (!data || typeof data !== 'object') {
      return NextResponse.json(
        { success: false, message: 'FormData ist erforderlich' },
        { status: 400 }
      );
    }

    const validation = validateHdBeurteilungFormData(data);
    if (!validation.isValid) {
      return NextResponse.json(
        { success: false, message: 'Validierungsfehler', errors: validation.errors },
        { status: 400 }
      );
    }

    const userJwt = getStrapiJwtFromRequest(request);
    const pdfService = getHdBeurteilungPdfService();
    const pdfBuffer = await pdfService.createPdf(data, userJwt);

    console.log('HD-Beurteilung PDF erstellt', {
      hundName: data.hundName,
      timestamp: new Date().toISOString(),
    });

    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="HD-Beurteilung.pdf"',
      },
    });
  } catch (error) {
    const meldung =
      error instanceof Error ? error.message : String(error);
    console.error('Fehler bei der HD-Beurteilung-PDF-Generierung:', error);

    const status =
      /Gotenberg|Strapi|Vorlage|leer/i.test(meldung) ? 502 : 500;

    return NextResponse.json(
      { success: false, message: meldung },
      { status },
    );
  }
}
