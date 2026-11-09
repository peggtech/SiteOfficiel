import type { Metadata } from 'next';
import { ClientPortalLanding } from '@/components/client-portal/ClientPortalLanding';

export const metadata: Metadata = {
  title: 'Espace client',
  description: 'Suivez vos projets PeggTech, les étapes, les échanges et les documents au même endroit.',
  robots: { index: false, follow: false },
};

export default function ClientSpacePage() {
  return <ClientPortalLanding />;
}
