import Link from 'next/link';

/**
 * Écran affiché tant que les clés Supabase ne sont pas renseignées.
 * Le site public, lui, fonctionne déjà : il sert le contenu de départ.
 */
export default function SupabaseAbsent() {
  const etapes = [
    {
      titre: 'Créer le projet Supabase',
      detail:
        'supabase.com → New project. Offre gratuite, région Europe (Frankfurt ou Paris). Notez le mot de passe de la base.',
    },
    {
      titre: 'Exécuter le schéma',
      detail:
        'SQL Editor → New query → coller tout le contenu de supabase/schema.sql → Run. Cela crée les tables, les policies RLS, les buckets et les données de départ (3 co-fondateurs, 2 talents, 4 articles, 11 moments).',
    },
    {
      titre: 'Créer l’unique compte admin',
      detail:
        'Authentication → Sign In / Providers → décocher « Allow new users to sign up ». Puis Authentication → Users → Add user : votre e-mail et votre mot de passe.',
    },
    {
      titre: 'Copier les clés',
      detail:
        'Project Settings → API. Copier « Project URL » et la clé « anon public » dans .env.local en local, et dans Vercel → Settings → Environment Variables (Production ET Preview).',
    },
    {
      titre: 'Redéployer',
      detail:
        'Sur Vercel, un nouveau déploiement suffit pour que les variables soient prises en compte.',
    },
  ];

  return (
    <div className="mx-auto max-w-3xl px-5 py-20 sm:px-8">
      <p className="surtitre text-xs">Espace administrateur</p>

      <h1 className="titre-massif mt-4 text-[1.95rem] sm:text-[2.5rem]">
        Supabase n&apos;est pas encore branché
      </h1>

      <p className="mt-6 leading-relaxed text-f2f-mist">
        Le site public fonctionne déjà : il affiche le contenu de départ
        (articles, talents, fondateurs et moments). L&apos;espace
        d&apos;administration, lui, a besoin de la base pour écrire. Voici les
        cinq étapes, dans l&apos;ordre.
      </p>

      <ol className="mt-10 space-y-6">
        {etapes.map((etape, index) => (
          <li
            key={etape.titre}
            className="flex gap-5 border border-f2f-yellow/20 bg-f2f-coal p-6"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-f2f-yellow/50 font-display text-lg text-f2f-yellow">
              {index + 1}
            </span>
            <div>
              <h2 className="font-condensed text-xl uppercase tracking-[0.12em] text-f2f-white">
                {etape.titre}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-f2f-grey">
                {etape.detail}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-10 border border-f2f-yellow/30 bg-f2f-yellow/5 p-6">
        <h2 className="font-condensed text-lg uppercase tracking-[0.15em] text-f2f-yellow">
          Les deux variables attendues
        </h2>
        <pre className="mt-4 overflow-x-auto bg-f2f-black p-4 text-xs text-f2f-mist">
          {`NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi…`}
        </pre>
        <p className="mt-3 text-xs leading-relaxed text-f2f-grey">
          Le modèle complet se trouve dans <code>.env.example</code>. La clé
          « service_role » n&apos;est utilisée nulle part : ne la copiez jamais
          dans ce fichier.
        </p>
      </div>

      <Link href="/" className="btn-f2f-contour mt-10 inline-flex">
        ← Retour au site
      </Link>
    </div>
  );
}
