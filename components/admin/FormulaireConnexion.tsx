'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { creerClientNavigateur } from '@/lib/supabase/client';
import { Bouton, Champ, classesChamp, Message } from './UiAdmin';

/**
 * Connexion à l'espace administrateur : e-mail + mot de passe via Supabase Auth.
 *
 * L'inscription publique est désactivée dans Supabase : il n'existe qu'un seul
 * compte, celui de Wens. Il n'y a donc volontairement aucun formulaire
 * d'inscription ici — seulement une réinitialisation de mot de passe.
 */
export default function FormulaireConnexion() {
  const router = useRouter();
  const parametres = useSearchParams();
  const suite = parametres.get('suite') || '/admin';

  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [etat, setEtat] = useState<'repos' | 'envoi' | 'erreur' | 'mail'>(
    'repos',
  );
  const [message, setMessage] = useState('');

  const seConnecter = async (event: React.FormEvent) => {
    event.preventDefault();
    const supabase = creerClientNavigateur();
    if (!supabase) return;

    setEtat('envoi');
    setMessage('');

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: motDePasse,
    });

    if (error) {
      setEtat('erreur');
      setMessage(
        error.message === 'Invalid login credentials'
          ? 'E-mail ou mot de passe incorrect.'
          : `Connexion impossible : ${error.message}`,
      );
      return;
    }

    router.push(suite);
    router.refresh();
  };

  const reinitialiser = async () => {
    const supabase = creerClientNavigateur();
    if (!supabase || !email.trim()) {
      setEtat('erreur');
      setMessage('Renseignez d’abord votre e-mail, puis recliquez.');
      return;
    }

    setEtat('envoi');
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/admin/connexion`,
    });

    if (error) {
      setEtat('erreur');
      setMessage(`Envoi impossible : ${error.message}`);
      return;
    }

    setEtat('mail');
    setMessage(
      'Si ce compte existe, un e-mail de réinitialisation vient de partir.',
    );
  };

  return (
    <div className="w-full max-w-md">
      <div className="mb-8 flex flex-col items-center gap-4 text-center">
        <Image
          src="/images/logo-f2f-removebg-preview.webp"
          alt="Face2Flow"
          width={200}
          height={88}
          unoptimized
          priority
          className="h-12 w-auto"
        />
        <p className="surtitre text-[10px]">Espace administrateur</p>
      </div>

      <form
        onSubmit={seConnecter}
        className="space-y-5 border border-f2f-yellow/25 bg-f2f-coal p-7"
      >
        <Champ label="E-mail" obligatoire>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="vous@exemple.com"
            className={classesChamp}
          />
        </Champ>

        <Champ label="Mot de passe" obligatoire>
          <input
            type="password"
            required
            autoComplete="current-password"
            value={motDePasse}
            onChange={(e) => setMotDePasse(e.target.value)}
            placeholder="••••••••"
            className={classesChamp}
          />
        </Champ>

        <Bouton
          type="submit"
          disabled={etat === 'envoi'}
          className="w-full"
        >
          {etat === 'envoi' ? 'Connexion…' : 'Se connecter'}
        </Bouton>

        {message && (
          <Message type={etat === 'erreur' ? 'erreur' : 'succes'}>
            {message}
          </Message>
        )}

        <button
          type="button"
          onClick={reinitialiser}
          className="block w-full text-center text-xs text-f2f-grey underline underline-offset-4 hover:text-f2f-yellow"
        >
          Mot de passe oublié ?
        </button>
      </form>

      <p className="mt-6 text-center text-xs leading-relaxed text-f2f-grey/70">
        Un seul compte administrateur existe. L&apos;inscription publique est
        désactivée dans Supabase.
      </p>

      <Link
        href="/"
        className="mt-6 block text-center font-condensed text-xs uppercase tracking-[0.2em] text-f2f-grey hover:text-f2f-yellow"
      >
        ← Retour au site
      </Link>
    </div>
  );
}
