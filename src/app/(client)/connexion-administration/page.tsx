import type { Metadata } from 'next';
import { AdminSignInForm } from '@/components/admin/AdminSignInForm';

export const metadata: Metadata = { title: 'Connexion administration | PeggTech', robots: { index: false, follow: false } };

export default function AdminSignInPage() {
  return <AdminSignInForm />;
}
