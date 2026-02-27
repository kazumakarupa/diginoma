import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import Sidebar from '@/components/ui/Sidebar';

export const dynamic = 'force-dynamic';

const isDevDemo = !process.env.NEXT_PUBLIC_SUPABASE_URL;

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let userEmail = '';

  if (isDevDemo) {
    userEmail = 'demo@diginoma.dev';
  } else {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      redirect('/login');
    }

    userEmail = user.email || '';
  }

  return (
    <div className="min-h-screen flex bg-gray-50">
      <Sidebar userEmail={userEmail} />
      <main className="flex-1 lg:ml-64">
        <div className="p-4 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
