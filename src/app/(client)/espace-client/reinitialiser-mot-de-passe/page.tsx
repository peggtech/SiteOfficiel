import type { Metadata } from 'next';
import { ClientPasswordResetForm } from '@/components/client-portal/ClientPasswordResetForm';

export const metadata: Metadata = { title: 'Réinitialiser mon mot de passe', robots: { index: false, follow: false } };

export default function ResetClientPasswordPage() {
  return <ClientPasswordResetForm />;
}
