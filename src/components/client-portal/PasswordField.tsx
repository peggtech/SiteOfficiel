'use client';

import { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

type PasswordFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  showStrength?: boolean;
  confirmationOf?: string;
  variant?: 'default' | 'dark';
};

const levels = [
  { label: 'Faible', color: 'bg-red-500', text: 'text-red-500', bars: 1 },
  { label: 'Moyen', color: 'bg-orange-500', text: 'text-orange-500', bars: 2 },
  { label: 'Bon', color: 'bg-yellow-400', text: 'text-yellow-600', bars: 3 },
  { label: 'Fort', color: 'bg-[#c85716]', text: 'text-[#c85716]', bars: 4 },
];

export function PasswordField({ label, value, onChange, autoComplete, showStrength = false, confirmationOf, variant = 'default' }: PasswordFieldProps) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const checks = [
    value.length >= 6,
    value.length >= 10,
    /[a-z]/.test(value) && /[A-Z]/.test(value),
    /\d/.test(value),
    /[^\p{L}\p{N}]/u.test(value),
  ];
  const score = checks.filter(Boolean).length;
  const level = score <= 1 ? levels[0] : score === 2 ? levels[1] : score <= 4 ? levels[2] : levels[3];
  const hasConfirmation = confirmationOf !== undefined && value.length > 0;
  const matches = hasConfirmation && value === confirmationOf;

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className={`block text-sm font-semibold ${variant === 'dark' ? 'text-neutral-200' : ''}`}>{label}</label>
      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          required
          minLength={6}
          maxLength={128}
          autoComplete={autoComplete}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={`w-full rounded-xl px-4 py-3 pr-12 font-normal outline-none transition ${variant === 'dark' ? 'h-12 border border-white/[0.12] bg-white/[0.035] text-sm text-white hover:border-white/20 focus:border-[#c85716]/70 focus:ring-4 focus:ring-[#c85716]/[0.08]' : 'border border-border bg-background focus:border-primary'}`}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          aria-pressed={visible}
          title={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          className={`absolute inset-y-0 right-0 inline-flex w-12 items-center justify-center rounded-r-xl transition focus-visible:outline-none focus-visible:ring-2 ${variant === 'dark' ? 'text-neutral-400 hover:text-[#c85716] focus-visible:ring-[#c85716]' : 'text-muted-foreground hover:text-foreground focus-visible:ring-primary'}`}
        >
          {visible ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>
      {showStrength && (value ? (
        <div className="space-y-1.5" aria-live="polite">
          <div className="flex gap-1.5" aria-hidden="true">
            {levels.map((_, index) => <span key={index} className={`h-1.5 flex-1 rounded-full ${index < level.bars ? level.color : 'bg-muted'}`} />)}
          </div>
          <p className={`text-xs font-medium ${level.text}`}>Sécurité : {value.length < 6 ? 'Trop court' : level.label} · 6 caractères minimum</p>
        </div>
      ) : <p className="text-xs font-normal text-muted-foreground">Au moins 6 caractères.</p>)}
      {hasConfirmation && <p aria-live="polite" className={`text-xs font-medium ${matches ? 'text-[#c85716]' : 'text-red-300'}`}>
        {matches ? 'Les mots de passe correspondent.' : 'Les mots de passe ne correspondent pas.'}
      </p>}
    </div>
  );
}
