import { creerClientServeur } from '@/lib/supabase/server';
import type { Moment } from '@/lib/types';
import GestionMoments from '@/components/admin/GestionMoments';
import { Message } from '@/components/admin/UiAdmin';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Moments F2F',
  robots: { index: false, follow: false },
};

export default async function PageMomentsAdmin() {
  const supabase = await creerClientServeur();

  const { data, error } = (await supabase
    ?.from('moments')
    .select('*')
    .order('ordre', { ascending: true })) ?? { data: null, error: null };

  return (
    <>
      {error && (
        <div className="mb-6">
          <Message type="erreur">
            Lecture des moments impossible : {error.message}. Vérifiez que
            supabase/schema.sql a bien été exécuté.
          </Message>
        </div>
      )}

      <GestionMoments moments={(data ?? []) as Moment[]} />
    </>
  );
}
