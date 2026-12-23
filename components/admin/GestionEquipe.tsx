'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Fondateur } from '@/lib/types';
import { FONDATEURS } from '@/content/donnees-site';
import { creerClientNavigateur } from '@/lib/supabase/client';
import { revaliderSite } from '@/app/admin/actions';
import TeleverseurImage from './TeleverseurImage';
import { Bouton, Carte, Champ, Message, classesChamp } from './UiAdmin';

/**
 * Modification des fiches des co-fondateurs (table `team`).
 *
 * Rappel affiché dans l'interface : les trois ont fondé le média ensemble, à
 * égalité. Le badge « CO-FONDATEUR » et le poids visuel identique des trois
 * cartes font partie de l'identité de la section, il ne faut pas les défaire.
 */
export default function GestionEquipe({
  equipe: initiale,
}: {
  equipe: Fondateur[];
}) {
  const router = useRouter();
  const [equipe, setEquipe] = useState<Fondateur[]>(initiale);
  const [message, setMessage] = useState('');
  const [erreur, setErreur] = useState('');
  const [occupe, setOccupe] = useState(false);

  const modifier = (id: string, champs: Partial<Fondateur>) =>
    setEquipe((liste) =>
      liste.map((f) => (f.id === id ? { ...f, ...champs } : f)),
    );

  const enregistrer = async (fondateur: Fondateur) => {
    const supabase = creerClientNavigateur();
    if (!supabase) return;

    setOccupe(true);
    setErreur('');
    setMessage('');

    const { error } = await supabase
      .from('team')
      .update({
        nom: fondateur.nom,
        titre: fondateur.titre,
        sous_titre: fondateur.sous_titre,
        description: fondateur.description,
        photo: fondateur.photo,
        badge: fondateur.badge,
        instagram: fondateur.instagram,
        tiktok: fondateur.tiktok,
        youtube: fondateur.youtube,
        ordre: fondateur.ordre,
        visible: fondateur.visible,
      })
      .eq('id', fondateur.id);

    setOccupe(false);

    if (error) {
      setErreur(`Enregistrement impossible : ${error.message}`);
      return;
    }

    setMessage(`La fiche de ${fondateur.nom} est enregistrée.`);
    await revaliderSite();
    router.refresh();
  };

  const importerDepart = async () => {
    const supabase = creerClientNavigateur();
    if (!supabase) return;

    setOccupe(true);
    const { data, error } = await supabase
      .from('team')
      .insert(
        FONDATEURS.map(({ id: _id, ...reste }) => reste),
      )
      .select('*');
    setOccupe(false);

    if (error) {
      setErreur(`Import impossible : ${error.message}`);
      return;
    }

    setEquipe((data ?? []) as Fondateur[]);
    setMessage('Les trois fiches de co-fondateurs ont été créées.');
    await revaliderSite();
    router.refresh();
  };

  return (
    <div className="space-y-7">
      <header>
        <p className="surtitre text-[10px]">Les fondateurs</p>
        <h1 className="titre-massif mt-3 text-[1.95rem] sm:text-[2.5rem]">Équipe</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-f2f-grey">
          Les fiches affichées dans la section « Les fondateurs » de la page
          d&apos;accueil. L&apos;ordre d&apos;affichage est Mike (1), Wens (2, au
          centre), Walace (3).
        </p>
      </header>

      <Message type="info">
        Les trois ont fondé Face2Flow ensemble, à égalité : gardez le badge
        « CO-FONDATEUR » sur les trois fiches. Wens est président parce
        qu&apos;il est la voix et la direction du média, pas parce qu&apos;il
        serait « le » fondateur.
      </Message>

      {message && <Message type="succes">{message}</Message>}
      {erreur && <Message type="erreur">{erreur}</Message>}

      {equipe.length === 0 ? (
        <Carte>
          <p className="text-center text-sm text-f2f-grey">
            Aucune fiche en base. Importez les trois co-fondateurs pour
            commencer.
          </p>
          <div className="mt-5 flex justify-center">
            <Bouton onClick={importerDepart} disabled={occupe}>
              Importer Mike, Wens et Walace
            </Bouton>
          </div>
        </Carte>
      ) : (
        <div className="grid gap-7 lg:grid-cols-3">
          {equipe.map((fondateur) => (
            <Carte key={fondateur.id} titre={fondateur.nom}>
              <div className="space-y-5">
                <TeleverseurImage
                  valeur={fondateur.photo}
                  surChangement={(url) => modifier(fondateur.id, { photo: url })}
                  prefixe={`fondateur-`}
                  label="Portrait"
                  ratio="aspect-[3/4]"
                />

                <Champ label="Nom" obligatoire>
                  <input
                    type="text"
                    value={fondateur.nom}
                    onChange={(e) =>
                      modifier(fondateur.id, { nom: e.target.value })
                    }
                    className={classesChamp}
                  />
                </Champ>

                <Champ
                  label="Titre"
                  aide="Écrit lettre par lettre sur la carte."
                  obligatoire
                >
                  <input
                    type="text"
                    value={fondateur.titre}
                    onChange={(e) =>
                      modifier(fondateur.id, { titre: e.target.value })
                    }
                    className={classesChamp}
                  />
                </Champ>

                <Champ label="Sous-titre" aide="Révélé au survol ou au tap.">
                  <input
                    type="text"
                    value={fondateur.sous_titre ?? ''}
                    onChange={(e) =>
                      modifier(fondateur.id, { sous_titre: e.target.value })
                    }
                    className={classesChamp}
                  />
                </Champ>

                <Champ label="Description">
                  <textarea
                    rows={4}
                    value={fondateur.description ?? ''}
                    onChange={(e) =>
                      modifier(fondateur.id, { description: e.target.value })
                    }
                    className={`${classesChamp} resize-y`}
                  />
                </Champ>

                <Champ label="Badge">
                  <input
                    type="text"
                    value={fondateur.badge ?? ''}
                    onChange={(e) =>
                      modifier(fondateur.id, { badge: e.target.value })
                    }
                    className={classesChamp}
                  />
                </Champ>

                <Champ label="Instagram">
                  <input
                    type="url"
                    value={fondateur.instagram ?? ''}
                    onChange={(e) =>
                      modifier(fondateur.id, {
                        instagram: e.target.value || null,
                      })
                    }
                    placeholder="https://www.instagram.com/…"
                    className={classesChamp}
                  />
                </Champ>

                <Champ label="Ordre d’affichage">
                  <input
                    type="number"
                    min={1}
                    max={9}
                    value={fondateur.ordre}
                    onChange={(e) =>
                      modifier(fondateur.id, {
                        ordre: Number(e.target.value) || 1,
                      })
                    }
                    className={classesChamp}
                  />
                </Champ>

                <Bouton
                  onClick={() => enregistrer(fondateur)}
                  disabled={occupe}
                  className="w-full"
                >
                  {occupe ? 'Enregistrement…' : 'Enregistrer'}
                </Bouton>
              </div>
            </Carte>
          ))}
        </div>
      )}
    </div>
  );
}
