'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { Fondateur } from '@/lib/types';
import TexteMachine from '@/components/ui/TexteMachine';
import { useMouvementReduit } from '@/lib/hooks';
import { cn } from '@/lib/utils';

/**
 * Carte d'un co-fondateur.
 *
 *   • inclinaison 3D qui suit la souris (et le gyroscope sur mobile)
 *   • reflet holographique jaune qui balaie la carte au survol
 *   • bordure néon #e4b531 qui pulse
 *   • nom géant en contour, qui se remplit de jaune à l'apparition / au survol
 *   • rôle écrit lettre par lettre avec curseur clignotant
 *   • badge « CO-FONDATEUR » en tampon légèrement de travers
 *   • sous-titre et description révélés au survol (ou au tap sur mobile)
 *
 * Les trois cartes ont exactement la même taille et le même poids visuel :
 * les trois ont fondé le média ensemble, à égalité.
 */
export default function CarteFondateur({
  fondateur,
  actif,
  index,
  gyroscope = false,
  className,
}: {
  fondateur: Fondateur;
  /** Vrai quand la carte est formée : déclenche le nom et la frappe du rôle. */
  actif: boolean;
  index: number;
  /** Active l'inclinaison au gyroscope (mobile). */
  gyroscope?: boolean;
  className?: string;
}) {
  const carte = useRef<HTMLDivElement>(null);
  const [survole, setSurvole] = useState(false);
  const [ouvertTactile, setOuvertTactile] = useState(false);
  const mouvementReduit = useMouvementReduit();

  const revele = survole || ouvertTactile;

  // ── Inclinaison à la souris ───────────────────────────────────────────────
  useEffect(() => {
    if (mouvementReduit) return;
    const element = carte.current;
    if (!element) return;

    let image = 0;
    const etat = { rx: 0, ry: 0, cibleRx: 0, cibleRy: 0, profondeur: 0, cibleProfondeur: 0 };

    const boucle = () => {
      etat.rx += (etat.cibleRx - etat.rx) * 0.12;
      etat.ry += (etat.cibleRy - etat.ry) * 0.12;
      etat.profondeur += (etat.cibleProfondeur - etat.profondeur) * 0.12;

      element.style.transform = `perspective(1100px) rotateX(${etat.rx.toFixed(
        2,
      )}deg) rotateY(${etat.ry.toFixed(2)}deg) translateZ(${etat.profondeur.toFixed(
        1,
      )}px)`;

      image = requestAnimationFrame(boucle);
    };
    image = requestAnimationFrame(boucle);

    const surMouvement = (event: PointerEvent) => {
      const zone = element.getBoundingClientRect();
      const x = (event.clientX - zone.left) / zone.width - 0.5;
      const y = (event.clientY - zone.top) / zone.height - 0.5;
      etat.cibleRy = x * 16;
      etat.cibleRx = -y * 14;
      etat.cibleProfondeur = 28;
      // Position du reflet holographique
      element.style.setProperty('--holo-x', `${(x + 0.5) * 100}%`);
      element.style.setProperty('--holo-y', `${(y + 0.5) * 100}%`);
    };

    const surSortie = () => {
      etat.cibleRx = 0;
      etat.cibleRy = 0;
      etat.cibleProfondeur = 0;
    };

    element.addEventListener('pointermove', surMouvement);
    element.addEventListener('pointerleave', surSortie);

    return () => {
      cancelAnimationFrame(image);
      element.removeEventListener('pointermove', surMouvement);
      element.removeEventListener('pointerleave', surSortie);
      element.style.transform = '';
    };
  }, [mouvementReduit]);

  // ── Inclinaison au gyroscope (mobile), si le capteur est disponible ───────
  useEffect(() => {
    if (!gyroscope || mouvementReduit) return;
    const element = carte.current;
    if (!element) return;
    if (typeof DeviceOrientationEvent === 'undefined') return;

    const surOrientation = (event: DeviceOrientationEvent) => {
      const { beta, gamma } = event;
      if (beta === null || gamma === null) return;
      // beta : avant/arrière (-180→180), gamma : gauche/droite (-90→90)
      const rx = Math.max(-12, Math.min(12, (beta - 45) * 0.22));
      const ry = Math.max(-12, Math.min(12, gamma * 0.22));
      element.style.transform = `perspective(1100px) rotateX(${-rx.toFixed(
        2,
      )}deg) rotateY(${ry.toFixed(2)}deg)`;
    };

    window.addEventListener('deviceorientation', surOrientation);
    return () =>
      window.removeEventListener('deviceorientation', surOrientation);
  }, [gyroscope, mouvementReduit]);

  return (
    <div
      ref={carte}
     
      tabIndex={0}
      role="group"
      aria-label={`${fondateur.nom} — ${fondateur.titre}`}
      onMouseEnter={() => setSurvole(true)}
      onMouseLeave={() => setSurvole(false)}
      onFocus={() => setSurvole(true)}
      onBlur={() => setSurvole(false)}
      onClick={() => setOuvertTactile((v) => !v)}
      className={cn(
        'groupe-carte relative flex h-full w-full flex-col justify-end overflow-hidden bg-f2f-coal',
        className,
      )}
      style={{
        transformStyle: 'preserve-3d',
        willChange: 'transform',
        border: '1px solid rgba(228,181,49,0.38)',
        contain: 'paint',
      }}
    >
      {/* Portrait */}
      {fondateur.photo && (
        <Image
          src={fondateur.photo}
          alt={`${fondateur.nom}, co-fondateur de Face2Flow`}
          fill
          sizes="(max-width: 1024px) 85vw, 32vw"
          className="object-cover object-top"
          priority={index === 1}
        />
      )}

      {/* Dégradé de lecture */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/10"
      />

      <div className="lignes-scan opacity-35" />

      {/* Reflet holographique jaune qui suit la souris */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 [.groupe-carte:hover_&]:opacity-100"
        style={{
          background:
            'radial-gradient(420px circle at var(--holo-x, 50%) var(--holo-y, 50%), rgba(228,181,49,0.3), transparent 62%)',
          mixBlendMode: 'overlay',
        }}
      />
      <div className="reflet-holo absolute inset-0" aria-hidden="true" />

      {/* Badge tampon CO-FONDATEUR */}
      <div className="absolute right-4 top-4 z-10">
        <span className="tampon bg-f2f-black/70 backdrop-blur-sm">
          {fondateur.badge || 'CO-FONDATEUR'}
        </span>
      </div>

      {/* Contenu texte : en flux, aligné en bas, pour qu'il ne puisse jamais
          recouvrir le nom quand la description se déplie. */}
      <div
        className="relative z-10 max-h-full overflow-hidden p-5 sm:p-6"
        style={{ transform: 'translateZ(40px)' }}
      >
        {/* Nom : contour, puis rempli de jaune */}
        <h3
          className={cn(
            'titre-massif titre-contour text-[1.75rem] leading-[1] tracking-[0.16em] sm:text-[2.05rem] lg:text-[1.9rem] xl:text-[2.2rem]',
            actif && 'est-rempli',
          )}
        >
          {fondateur.nom}
        </h3>

        {/* Rôle écrit lettre par lettre */}
        <p className="mt-3 min-h-[2.6em] font-condensed text-sm uppercase leading-snug tracking-[0.12em] text-f2f-white sm:text-base">
          <TexteMachine
            texte={fondateur.titre}
            actif={actif}
            vitesse={30}
            delai={360 + index * 180}
          />
        </p>

        {/* Sous-titre et description, révélés au survol / au tap */}
        <div
          className="overflow-hidden transition-[max-height,opacity] duration-500 ease-out"
          style={{
            maxHeight: revele ? 220 : 0,
            opacity: revele ? 1 : 0,
          }}
        >
          {fondateur.sous_titre && (
            <p className="mt-3 font-condensed text-sm uppercase tracking-[0.22em] text-f2f-yellow">
              {fondateur.sous_titre}
            </p>
          )}
          {fondateur.description && (
            <p className="mt-2 text-sm leading-relaxed text-f2f-mist">
              {fondateur.description}
            </p>
          )}
          {fondateur.instagram && (
            <a
              href={fondateur.instagram}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="mt-3 inline-block font-condensed text-xs uppercase tracking-[0.25em] text-f2f-yellow underline underline-offset-4"
            >
              Instagram
            </a>
          )}
        </div>

        {/* Invite à ouvrir, visible seulement quand c'est replié */}
        <p
          aria-hidden="true"
          className="mt-3 font-condensed text-[10px] uppercase tracking-[0.3em] text-f2f-grey/70 transition-opacity duration-300"
          style={{ opacity: revele ? 0 : 1 }}
        >
          Survoler / toucher
        </p>
      </div>
    </div>
  );
}
