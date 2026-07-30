import { NextResponse, type NextRequest } from 'next/server';
import { estAdmin } from '@/lib/admin-auth';
import { generateFamilyExcel } from '@/lib/reports/excel';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  if (!(await estAdmin(req))) {
    return NextResponse.json({ error: 'Session expirée.' }, { status: 401 });
  }

  try {
    const excelBuffer = await generateFamilyExcel();
    const filename = `famille-tamendjong-${new Date().toISOString().slice(0, 10)}.xlsx`;

    return new NextResponse(new Uint8Array(excelBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    console.error('Excel Generation Error:', error);
    return NextResponse.json({ error: 'Erreur lors de la génération du fichier Excel.' }, { status: 500 });
  }
}
