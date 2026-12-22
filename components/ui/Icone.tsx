/**
 * Jeu d'icônes maison, tracées au trait.
 *
 * Elles sont dessinées ici plutôt que chargées en fichier : elles héritent de
 * la couleur du texte (`currentColor`), restent nettes à toutes les tailles,
 * et n'ajoutent aucune requête réseau.
 */

export type NomIcone =
  | 'creativite'
  | 'communaute'
  | 'authenticite'
  | 'visibilite'
  | 'reseau'
  | 'reconnaissance';

const TRACES: Record<NomIcone, React.ReactNode> = {
  // Pinceau : la création
  creativite: (
    <>
      <path d="M4 20c0-2 1.2-3.2 3-3.2 1.6 0 2.6 1 2.6 2.4C9.6 21 7.4 22 4 22c0-.8 0-1.2 0-2Z" />
      <path d="m9.5 16.5 9-9.8a2.1 2.1 0 0 1 3 0 2.1 2.1 0 0 1 0 3l-9.8 9" />
      <path d="m14 7 3 3" />
    </>
  ),
  // Trois silhouettes : la communauté
  communaute: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" />
      <path d="M16 5.5a3 3 0 0 1 0 5.8" />
      <path d="M18 14.8c1.9.7 3 2.3 3 4.4" />
    </>
  ),
  // Sceau validé : l'authenticité
  authenticite: (
    <>
      <path d="M12 2.8 20 6v6c0 4.2-3.2 7.6-8 9.2-4.8-1.6-8-5-8-9.2V6l8-3.2Z" />
      <path d="m8.8 12 2.3 2.3 4.3-4.6" />
    </>
  ),
  // Mégaphone : la visibilité
  visibilite: (
    <>
      <path d="M3.5 9.5v4a1 1 0 0 0 1 1h3l7 4.2V4.3l-7 4.2h-3a1 1 0 0 0-1 1Z" />
      <path d="M18.5 8.2a5 5 0 0 1 0 7.6" />
      <path d="M7.5 14.5V19a1.5 1.5 0 0 0 3 0v-3" />
    </>
  ),
  // Nœuds reliés : le réseau
  reseau: (
    <>
      <circle cx="6" cy="6" r="2.4" />
      <circle cx="18" cy="6" r="2.4" />
      <circle cx="12" cy="18" r="2.4" />
      <path d="M8.4 6h7.2" />
      <path d="m7.2 8.1 3.6 7.8" />
      <path d="m16.8 8.1-3.6 7.8" />
    </>
  ),
  // Médaille : la reconnaissance
  reconnaissance: (
    <>
      <circle cx="12" cy="9" r="5.2" />
      <path d="m12 6.6 1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3 1-2Z" />
      <path d="m8.4 13.6-1.6 7.6 5.2-2.6 5.2 2.6-1.6-7.6" />
    </>
  ),
};

export default function Icone({
  nom,
  className,
}: {
  nom: NomIcone;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {TRACES[nom]}
    </svg>
  );
}
