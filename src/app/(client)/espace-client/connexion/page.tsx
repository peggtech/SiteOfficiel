import type { Metadata } from 'next';
import { ClientSignInForm } from '@/components/client-portal/ClientSignInForm';

export const metadata: Metadata = { title: 'Connexion client', robots: { index: false, follow: false } };

export default async function ClientSignInPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return <ClientSignInForm nextPath={next ?? '/espace-client/tableau-de-bord'} />;
}
