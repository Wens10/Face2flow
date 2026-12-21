'use client';

import { useRef, useState } from 'react';
import emailjs from '@emailjs/browser';

/**
 * Formulaire unique de la page Collaborer : il remplace les deux formulaires
 * de l'ancien site (Collaborer + Contact).
 *
 * L'envoi passe par EmailJS, avec exactement les mêmes service et templates
 * qu'avant — Wens n'a rien à reconfigurer. Deux envois enchaînés :
 *   1. le message vers Face2Flow
 *   2. l'accusé de réception vers la personne qui écrit
 *
 * Les paramètres envoyés reprennent les noms attendus par les templates
 * existants (fullname, email, phone, subject, speciality, message, portfolio,
 * time), pour que les deux continuent de fonctionner tels quels.
 */

const CLE_PUBLIQUE =
  process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY || 'BDuPNByBtyP5dytd0';
const SERVICE = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID || 'service_u13few8';
const TEMPLATE_ADMIN =
  process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ADMIN || 'template_sa4f1sn';
const TEMPLATE_CLIENT =
  process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_CLIENT || 'template_ttc2fr3';

const TYPES_DEMANDE = [
  'Proposer un article',
  'Être interviewé',
  'Partenariat média',
  'Contribution créative',
  'Proposer mon profil de talent',
  'Presse',
  'Autre',
] as const;

type Etat = 'repos' | 'envoi' | 'succes' | 'erreur';

export default function FormulaireCollaborer() {
  const formulaire = useRef<HTMLFormElement>(null);
  const [etat, setEtat] = useState<Etat>('repos');
  const [message, setMessage] = useState('');

  const envoyer = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (etat === 'envoi') return;

    const form = event.currentTarget;
    const donnees = new FormData(form);

    const parametres = {
      fullname: String(donnees.get('name') ?? ''),
      email: String(donnees.get('email') ?? ''),
      phone: String(donnees.get('phone') ?? '') || 'Non renseigné',
      subject: String(donnees.get('subject') ?? ''),
      speciality: String(donnees.get('speciality') ?? '') || 'Non renseignée',
      message: String(donnees.get('message') ?? ''),
      portfolio: String(donnees.get('portfolio') ?? '') || 'Aucun lien',
      time: new Date().toLocaleString('fr-FR'),
    };

    setEtat('envoi');
    setMessage('');

    try {
      emailjs.init(CLE_PUBLIQUE);

      // 1 — le message part vers Face2Flow
      await emailjs.send(SERVICE, TEMPLATE_ADMIN, parametres);
      // 2 — l'accusé de réception part vers la personne qui écrit
      await emailjs.send(SERVICE, TEMPLATE_CLIENT, parametres);

      setEtat('succes');
      setMessage(
        'Merci ! Votre message est bien parti. Nous répondons sous 48 h ouvrées.',
      );
      form.reset();
    } catch (erreur) {
      console.error('Envoi EmailJS impossible :', erreur);
      setEtat('erreur');
      setMessage(
        "L'envoi a échoué. Réessayez dans un instant, ou écrivez-nous directement à face2flowpro@gmail.com.",
      );
    }
  };

  const champ =
    'w-full border border-f2f-yellow/25 bg-f2f-black px-4 py-3 text-sm text-f2f-white placeholder:text-f2f-grey/60 transition-colors focus:border-f2f-yellow focus:outline-none';
  const etiquette =
    'mb-2 block font-condensed text-xs uppercase tracking-[0.25em] text-f2f-grey';

  return (
    <form
      ref={formulaire}
      onSubmit={envoyer}
      className="surface-beton space-y-5 p-6 sm:p-8"
      noValidate={false}
    >
      <h3 className="font-display text-3xl uppercase tracking-brutal text-f2f-white">
        Soumettez votre projet
      </h3>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={etiquette}>
            Nom complet *
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            autoComplete="name"
            placeholder="Votre nom"
            className={champ}
          />
        </div>

        <div>
          <label htmlFor="email" className={etiquette}>
            Email *
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="votre@email.com"
            className={champ}
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="phone" className={etiquette}>
            Téléphone (optionnel)
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+33 6 12 34 56 78"
            className={champ}
          />
        </div>

        <div>
          <label htmlFor="subject" className={etiquette}>
            Type de demande *
          </label>
          <select id="subject" name="subject" required className={champ} defaultValue="">
            <option value="" disabled>
              Sélectionnez une option
            </option>
            {TYPES_DEMANDE.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="speciality" className={etiquette}>
          Votre spécialité
        </label>
        <input
          id="speciality"
          name="speciality"
          type="text"
          placeholder="Ex : rap, mode, photographie, entrepreneuriat…"
          className={champ}
        />
      </div>

      <div>
        <label htmlFor="message" className={etiquette}>
          Décrivez votre projet *
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={6}
          placeholder="Parlez-nous de votre projet…"
          className={`${champ} resize-y`}
        />
      </div>

      <div>
        <label htmlFor="portfolio" className={etiquette}>
          Portfolio / liens (optionnel)
        </label>
        <input
          id="portfolio"
          name="portfolio"
          type="url"
          placeholder="https://…"
          className={champ}
        />
      </div>

      <div className="flex items-start gap-3">
        <input
          id="consent"
          name="consent"
          type="checkbox"
          required
          className="mt-1 h-4 w-4 accent-[#FFC501]"
        />
        <label htmlFor="consent" className="text-xs leading-relaxed text-f2f-grey">
          J&apos;accepte que mes données soient utilisées pour me recontacter.
          Elles ne sont jamais revendues et sont conservées 3 ans au maximum (voir
          la politique de confidentialité).
        </label>
      </div>

      <button
        type="submit"
        disabled={etat === 'envoi'}
        data-magnetique
        className="btn-f2f w-full disabled:cursor-not-allowed disabled:opacity-60"
      >
        {etat === 'envoi' ? 'Envoi en cours…' : 'Envoyer ma proposition'}
      </button>

      {/* Retour d'envoi, annoncé aux lecteurs d'écran */}
      {message && (
        <p
          role="status"
          aria-live="polite"
          className={
            etat === 'succes'
              ? 'border border-f2f-yellow/50 bg-f2f-yellow/10 p-4 text-sm text-f2f-yellow'
              : 'border border-red-500/50 bg-red-500/10 p-4 text-sm text-red-300'
          }
        >
          {message}
        </p>
      )}
    </form>
  );
}
