import { NextResponse, type NextRequest } from 'next/server';
import { estAdmin } from '@/lib/admin-auth';
import { generateFamilyPDF } from '@/lib/reports/pdf';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  if (!(await estAdmin(req))) {
    return NextResponse.json({ error: 'Session expirée.' }, { status: 401 });
  }

  try {
    const pdfBuffer = await generateFamilyPDF();
    const filename = `famille-tamendjong-${new Date().toISOString().slice(0, 10)}.pdf`;

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    console.error('PDF Generation Error:', error);
    return NextResponse.json({ error: 'Erreur lors de la génération du PDF.' }, { status: 500 });
  }
}
