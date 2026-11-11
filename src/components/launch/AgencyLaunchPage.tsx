'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowRight, ArrowUpRight, Check, Mail, MessageCircle } from 'lucide-react';
import styles from './AgencyLaunchPage.module.css';

const services = [
  'Sites et plateformes web',
  'Applications mobiles',
  'Logiciels métier',
  'Intelligence artificielle',
  'Automatisation et intégrations',
  'Cloud et sécurité',
];

export function AgencyLaunchPage() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setState('sending');
    setMessage('');

    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, website: formData.get('website') }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Inscription impossible pour le moment.');

      setState('success');
      setMessage(result.alreadySubscribed
        ? 'Cette adresse reçoit déjà la lettre PeggTech.'
        : 'Merci. Vous recevrez un message de confirmation par e-mail.');
      setEmail('');
    } catch (error) {
      setState('error');
      setMessage(error instanceof Error ? error.message : 'Une erreur est survenue. Réessayez dans un instant.');
    }
  }

  return (
    <main className={styles.page} aria-labelledby="launch-title">
      <div className={styles.ambient} aria-hidden="true">
        <div className={styles.grid} />
        <div className={styles.orbit} />
        <div className={styles.light} />
      </div>

      <div className={styles.frame}>
        <header className={styles.header}>
          <a className={styles.brand} href="/" aria-label="PeggTech">
            <Image src="/logo.svg" alt="" width={42} height={42} priority />
            <span>PeggTech<small>Création digitale</small></span>
          </a>
          <div className={styles.status}><span /> Ouverture en préparation</div>
        </header>

        <div className={styles.content}>
          <section className={styles.intro}>
            <p className={styles.eyebrow}>Une nouvelle agence numérique prend forme</p>
            <h1 id="launch-title">Agence en <em>création.</em></h1>
            <p className={styles.lead}>Nous préparons PeggTech pour accompagner vos idées, de la première conversation jusqu’à la mise en ligne.</p>

            <div className={styles.services}>
              <h2>Ce que nous construisons</h2>
              <ul>
                {services.map((service, index) => (
                  <li key={service}><span>0{index + 1}</span>{service}<ArrowUpRight aria-hidden="true" size={15} /></li>
                ))}
              </ul>
            </div>
          </section>

          <aside className={styles.aside}>
            <div className={styles.note}>
              <span className={styles.noteIndex}>PEGGTECH <span>·</span> 2026</span>
              <p>Une idée mérite un espace pour grandir. Le nôtre ouvre bientôt.</p>
              <div className={styles.noteRule}><span /></div>
              <span className={styles.noteFoot}>C. Karl Koumba · Fondateur</span>
            </div>

            <div className={styles.newsletter}>
              <p className={styles.eyebrow}>Recevoir les nouvelles</p>
              <h2>La lettre PeggTech</h2>
              <p className={styles.newsletterCopy}>L’ouverture, les services et quelques idées utiles — directement par e-mail.</p>
              <form onSubmit={handleSubmit} className={styles.form}>
                <label className={styles.srOnly} htmlFor="launch-email">Votre adresse e-mail</label>
                <input
                  id="launch-email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="Votre adresse e-mail"
                  value={email}
                  onChange={(event) => { setEmail(event.target.value); if (state !== 'idle') setState('idle'); }}
                  required
                  disabled={state === 'sending'}
                  aria-describedby="launch-consent launch-status"
                />
                <div className={styles.honeypot} aria-hidden="true">
                  <label htmlFor="launch-website">Ne pas remplir</label>
                  <input id="launch-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
                </div>
                <button type="submit" disabled={state === 'sending'} aria-label="S’inscrire à la lettre PeggTech">
                  {state === 'success' ? <Check size={19} /> : <ArrowRight size={19} />}
                </button>
              </form>
              <p id="launch-consent" className={styles.consent}>En vous inscrivant, vous acceptez de recevoir occasionnellement les nouvelles de PeggTech.</p>
              <p id="launch-status" className={styles.statusMessage} aria-live="polite" data-error={state === 'error'}>{message}</p>
            </div>
          </aside>
        </div>

        <footer className={styles.footer}>
          <span className={styles.footerLabel}>Parlons de votre projet</span>
          <div className={styles.contacts}>
            <a href="mailto:contact@peggtech.com"><Mail aria-hidden="true" size={16} />contact@peggtech.com</a>
            <a href="https://wa.me/242061295450" target="_blank" rel="noreferrer"><MessageCircle aria-hidden="true" size={16} />+242 06 129 5450</a>
          </div>
          <span className={styles.copyright}>© 2026 PeggTech</span>
        </footer>
      </div>
    </main>
  );
}
