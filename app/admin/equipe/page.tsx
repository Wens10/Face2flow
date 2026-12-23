import { creerClientServeur } from '@/lib/supabase/server';
import type { Fondateur } from '@/lib/types';
import GestionEquipe from '@/components/admin/GestionEquipe';
import { Message } from '@/components/admin/UiAdmin';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Équipe',
  robots: { index: false, follow: false },
};

export default async function PageEquipeAdmin() {
  const supabase = await creerClientServeur();

  const { data, error } = (await supabase
    ?.from('team')
    .select('*')
    .order('ordre', { ascending: true })) ?? { data: null, error: null };

  return (
    <>
      {error && (
        <div className="mb-6">
          <Message type="erreur">
            Lecture de l’équipe impossible : {error.message}. Vérifiez que
            supabase/schema.sql a bien été exécuté.
          </Message>
        </div>
      )}

      <GestionEquipe equipe={(data ?? []) as Fondateur[]} />
    </>
  );
}
