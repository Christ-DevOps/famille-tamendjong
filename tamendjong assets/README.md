# Famille Tamendjong — recensement

Formulaire public + console admin, à déployer ce soir pour l'assemblée de demain à Bangangté.

**Principe directeur :** on ne demande jamais « êtes-vous fils, petit-fils, arrière-petit-fils ? ».
On demande **qui est votre père** et **qui est votre mère**, et la génération se calcule.
Une question fiable remplace une question que la moitié de la famille interprétera autrement.

---

## 1. Montage du projet (~15 min)

```bash
npx create-next-app@latest tamendjong --ts --app --eslint --no-tailwind --src-dir=false --import-alias "@/*"
cd tamendjong
npm i @supabase/supabase-js xlsx
```

Copie ensuite `app/`, `lib/` et `supabase/` de ce dossier par-dessus le projet généré
(remplace `app/page.tsx`, `app/layout.tsx`, `app/globals.css`).

Vérifie que `tsconfig.json` contient bien :

```json
"paths": { "@/*": ["./*"] }
```

Test local : `npm run dev` → http://localhost:3000

---

## 2. Supabase (~20 min)

1. supabase.com → **New project** (région : `eu-west` est la plus proche du Cameroun).
2. **SQL Editor** → colle `supabase/schema.sql` → Run.
3. **SQL Editor** → colle `supabase/seed.sql` → Run. Vérifie que la requête finale renvoie
   bien Papa Tamendjong (0), Tamendjong (1), Mentou Hélène (2), et Djanjio Fride sans
   génération — c'est normal, elle entre dans la famille par alliance.
4. **Settings → API** : note `Project URL`, la clé `anon`, et la clé `service_role`.

La table est en RLS sans aucune policy : personne ne lit la base depuis un navigateur.
Toutes les lectures passent par les routes API avec la clé `service_role`.
La clé `anon` ne sert qu'à téléverser une photo dans le bucket `photos`.

---

## 3. Bot Telegram (~10 min)

1. Telegram → cherche **@BotFather** → `/newbot` → note le **token**.
2. Envoie n'importe quel message à ton nouveau bot.
3. Ouvre `https://api.telegram.org/bot<TON_TOKEN>/getUpdates` dans un navigateur →
   récupère `message.chat.id`. C'est ton **chat id**.

Pour recevoir les notifications à plusieurs (toi + un cousin) : crée un groupe, ajoute le bot,
et utilise l'id du groupe (il commence par `-`).

---

## 4. Variables d'environnement

`.env.local` en développement, puis les mêmes dans **Vercel → Settings → Environment Variables** :

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
TELEGRAM_BOT_TOKEN=123456:AAE...
TELEGRAM_CHAT_ID=987654321
ADMIN_PASSWORD=un-mot-de-passe-long-que-tu-retiens
```

`SUPABASE_SERVICE_ROLE_KEY` n'a pas le préfixe `NEXT_PUBLIC_` : elle ne doit **jamais**
partir dans le navigateur. Ne l'importe que dans des fichiers `app/api/**`.

---

## 5. Déploiement (~10 min)

```bash
git init && git add -A && git commit -m "recensement famille"
gh repo create tamendjong --private --source=. --push   # ou pousse via l'interface GitHub
```

Vercel → **Import Project** → ajoute les 6 variables → Deploy.

Prends un domaine court dans **Settings → Domains** — les gens vont le taper à la main :
`famille-tamendjong.vercel.app` est déjà limite. Un `.com` court à 2 000 FCFA vaut l'achat.

---

## 6. Plan de la nuit (4–6 h)

| Durée | Étape | Signal d'arrêt |
|---|---|---|
| 0:00–0:20 | Backup no-code **d'abord** (Google Form ou Airtable) | Un lien de secours existe |
| 0:20–0:50 | Next.js + Supabase + premier déploiement Vercel | Une page blanche s'affiche en ligne |
| 0:50–1:50 | Formulaire public | Une fiche part et arrive en base |
| 1:50–2:30 | Photo : compression + envoi | Une photo prise au téléphone arrive dans le bucket |
| 2:30–3:15 | Console admin + exports | Un fichier Excel se télécharge sur ton téléphone |
| 3:15–3:40 | Telegram | Ton téléphone vibre à l'enregistrement |
| 3:40–4:30 | **Test sur téléphone réel, en données mobiles, pas en Wi-Fi** | 3 fiches complètes de bout en bout |
| 4:30–5:00 | QR code, amorçage de l'arbre, message WhatsApp prêt | Tu peux dormir |

Le créneau de test est celui qu'on sacrifie quand la nuit avance. Ne le sacrifie pas :
c'est là qu'on découvre que l'envoi de photo casse sur Orange CM mais pas en Wi-Fi.

---

## 7. Le jour même

- **QR code** imprimé en A4, collé à l'entrée. Génère-le après le déploiement, pas avant.
- **Le lien dans le groupe WhatsApp** la veille au soir, pas le jour même.
- **Trois jeunes en mode saisie** : la plupart des aînés ne rempliront rien eux-mêmes.
  Le bouton « Enregistrer une autre personne » garde la lignée et le parent d'une fiche à
  l'autre — enchaîner six frères et sœurs prend deux minutes.
- **Vingt formulaires papier** avec les mêmes champs, pour la file d'attente et les coupures
  réseau. Quelqu'un les saisira dimanche.
- **Une batterie externe.** Ton téléphone est le tableau de bord.

---

## 8. Après l'assemblée

Quand des parents sont rattachés après coup, les générations se recalculent :

```sql
update people p set generation = t.generation
from people_tree t
where t.id = p.id and p.generation is distinct from t.generation;
```

Le champ `enfants` (texte libre) sert alors à recoller les fiches orphelines : cherche les
personnes dont le `pere_nom` correspond à quelqu'un qui les a listées comme enfant.

Le champ `anecdote` est la matière première du récit familial. C'est le seul champ
irremplaçable du formulaire — les noms, on peut les retrouver ; les histoires des aînés,
non.
