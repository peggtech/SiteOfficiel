import type { Metadata } from 'next';
import { CreateClientAccountForm } from '@/components/client-portal/CreateClientAccountForm';

export const metadata: Metadata = { title: 'Créer mon compte client', robots: { index: false, follow: false } };

export default async function CreateAccountPage({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  const { email } = await searchParams;
  return <CreateClientAccountForm email={email ?? ''} />;
}
