import type { Metadata } from 'next';
import { creerClientServeur } from '@/lib/supabase/server';
import { supabaseConfigure } from '@/lib/supabase/config';
import NavAdmin from '@/components/admin/NavAdmin';
import SupabaseAbsent from '@/components/admin/SupabaseAbsent';

export const metadata: Metadata = {
  title: 'Administration',
  robots: { index: false, follow: false, nocache: true },
};

/** L'admin lit toujours l'état de session en direct : jamais de cache. */
export const dynamic = 'force-dynamic';

export default async function LayoutAdmin({
  children,
}: {
  children: React.ReactNode;
}) {
  // Sans clés Supabase, on affiche la marche à suivre plutôt qu'un écran cassé
  if (!supabaseConfigure) {
    return (
      <div className="min-h-screen bg-f2f-black">
        <SupabaseAbsent />
      </div>
    );
  }

  const supabase = await creerClientServeur();
  const { data } = (await supabase?.auth.getUser()) ?? { data: { user: null } };
  const email = data.user?.email ?? null;

  return (
    <div className="min-h-screen bg-f2f-ink text-f2f-mist">
      {email && <NavAdmin email={email} />}
      <main className="mx-auto max-w-[1400px] px-5 py-8 sm:px-8 sm:py-10">
        {children}
      </main>
    </div>
  );
}
