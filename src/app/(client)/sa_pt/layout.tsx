import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/supabase/admin-auth';
import { AdminShell } from '@/components/admin/AdminShell';

export const metadata: Metadata = { title: 'Administration', robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  try {
    const admin = await requireAdmin();
    return <AdminShell name={admin.name} email={admin.email}>{children}</AdminShell>;
  } catch (error) {
    if (error && typeof error === 'object' && 'digest' in error && String(error.digest).startsWith('NEXT_REDIRECT')) throw error;
    redirect('/espace-client/connexion?next=/sa_pt');
  }
}
