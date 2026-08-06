import { NextResponse } from 'next/server';
import { admin } from '@/lib/supabase';
import { libelleGeneration } from '@/lib/lineage';

export const dynamic = 'force-dynamic';

const texte = (v: unknown) => {
  const s = typeof v === 'string' ? v.trim() : '';
  return s === '' ? null : s.slice(0, 2000);
};
const entier = (v: unknown) => {
  const n = parseInt(String(v ?? ''), 10);
  return Number.isFinite(n) ? n : null;
};

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Requête illisible.' }, { status: 400 });
  }

  if (!texte(body.nom)) {
    return NextResponse.json({ error: 'Le nom est obligatoire.' }, { status: 400 });
  }

  // --- Génération dérivée du parent. Jamais saisie à la main. ---
  // Les épouses entrent par alliance : leur generation est null. Il faut donc
  // interroger les DEUX parents et retenir celui qui porte une génération,
  // sinon un enfant rattaché à sa seule mère se retrouverait sans place.
  let generation: number | null = null;
  const idsParents = [texte(body.pere_id), texte(body.mere_id)].filter(Boolean) as string[];
  if (idsParents.length) {
    const { data: parents } = await admin
      .from('people')
      .select('generation')
      .in('id', idsParents);
    const niveaux = (parents ?? [])
      .map((p) => p.generation)
      .filter((g): g is number => g !== null && g !== undefined);
    if (niveaux.length) generation = Math.min(...niveaux) + 1;
  }

  const ligne = {
    nom: texte(body.nom),
    prenoms: texte(body.prenoms),
    surnom: texte(body.surnom),
    sexe: body.sexe === 'M' || body.sexe === 'F' ? body.sexe : null,
    photo_url: texte(body.photo_url),
    annee_naissance: entier(body.annee_naissance),
    lieu_naissance: texte(body.lieu_naissance),
    vivant: body.vivant !== false,
    annee_deces: entier(body.annee_deces),
    pere_id: texte(body.pere_id),
    mere_id: texte(body.mere_id),
    pere_nom: texte(body.pere_nom),
    mere_nom: texte(body.mere_nom),
    branch_id: texte(body.branch_id),
    generation,
    rang_fratrie: entier(body.rang_fratrie),
    conjoints: texte(body.conjoints),
    enfants: texte(body.enfants),
    telephone: texte(body.telephone),
    ville: texte(body.ville),
    quartier: texte(body.quartier),
    pays: texte(body.pays) ?? 'Cameroun',
    profession: texte(body.profession),
    anecdote: texte(body.anecdote),
    est_soi_meme: body.est_soi_meme !== false,
    rempli_par: texte(body.rempli_par),
    rempli_par_tel: texte(body.rempli_par_tel),
  };

  const { data, error } = await admin.from('people').insert(ligne).select().single();
  if (error) {
    return NextResponse.json({ error: "Enregistrement refusé par la base." }, { status: 500 });
  }

  // Notification Telegram — ne doit jamais faire échouer l'enregistrement.
  notifier(data).catch(() => {});

  return NextResponse.json({
    ok: true,
    id: data.id,
    generation,
    libelle: libelleGeneration(generation, data.sexe),
  });
}

async function notifier(p: Record<string, any>) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return;

  const { count } = await admin.from('people').select('id', { count: 'exact', head: true });
  const nom = [p.nom, p.prenoms].filter(Boolean).join(' ');
  const legende = [
    `<b>${nom}</b>`,
    `${libelleGeneration(p.generation, p.sexe)}`,
    p.pere_nom || p.mere_nom ? `Parent déclaré : ${p.pere_nom ?? p.mere_nom}` : null,
    p.ville ? `${p.ville}, ${p.pays ?? ''}`.trim() : null,
    p.telephone ? `Tel : ${p.telephone}` : null,
    !p.est_soi_meme && p.rempli_par ? `Saisi par : ${p.rempli_par}` : null,
    `— fiche n°${count ?? '?'}`,
  ]
    .filter(Boolean)
    .join('\n');

  const base = `https://api.telegram.org/bot${token}`;
  const commun = { chat_id: chat, parse_mode: 'HTML' as const };

  if (p.photo_url) {
    await fetch(`${base}/sendPhoto`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...commun, photo: p.photo_url, caption: legende }),
    });
  } else {
    await fetch(`${base}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...commun, text: legende }),
    });
  }
}
