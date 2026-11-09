import type { Metadata } from 'next';
import { ClientEmailConfirmation } from '@/components/client-portal/ClientEmailConfirmation';

export const metadata: Metadata = { title: 'Confirmer mon adresse', robots: { index: false, follow: false } };

export default async function ConfirmClientEmailPage({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  const { email } = await searchParams;
  return <ClientEmailConfirmation initialEmail={email ?? ''} />;
}
