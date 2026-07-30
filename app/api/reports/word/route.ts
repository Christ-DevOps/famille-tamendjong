import { NextResponse, type NextRequest } from 'next/server';
import { estAdmin } from '@/lib/admin-auth';
import { generateFamilyWord } from '@/lib/reports/word';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  if (!(await estAdmin(req))) {
    return NextResponse.json({ error: 'Session expirée.' }, { status: 401 });
  }

  try {
    const wordBuffer = await generateFamilyWord();
    const filename = `famille-tamendjong-${new Date().toISOString().slice(0, 10)}.docx`;

    return new NextResponse(new Uint8Array(wordBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    console.error('Word Generation Error:', error);
    return NextResponse.json({ error: 'Erreur lors de la génération du fichier Word.' }, { status: 500 });
  }
}
