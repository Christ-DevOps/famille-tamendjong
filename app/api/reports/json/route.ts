import { NextResponse, type NextRequest } from 'next/server';
import { estAdmin } from '@/lib/admin-auth';
import { buildJsonReport } from '@/lib/reports/json';

export const dynamic = 'force-dynamic';

/** Le middleware protège déjà /api/reports/*, mais une route qui expose des
 *  téléphones et des anecdotes revérifie — même raison que /api/admin/*. */
export async function GET(req: NextRequest) {
  if (!(await estAdmin(req))) {
    return NextResponse.json({ error: 'Session expirée.' }, { status: 401 });
  }

  const rapport = await buildJsonReport();
  if (!rapport) {
    return NextResponse.json({ error: 'Lecture impossible.' }, { status: 500 });
  }

  return NextResponse.json(rapport);
}
