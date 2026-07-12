'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AdminSidebar } from '@/components/admin/admin-sidebar';
import { adminFetch, tokenStore } from '@/lib/admin-api';
import { useAuthStore } from '@/store/auth-store';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const setAdmin = useAuthStore((s) => s.setAdmin);
  const [checking, setChecking] = useState(true);

  const isLoginPage = pathname === '/admin/login';

  useEffect(() => {
    if (isLoginPage) {
      setChecking(false);
      return;
    }

    const token = tokenStore.getAccess();
    if (!token) {
      router.replace('/admin/login');
      return;
    }

    adminFetch<{ data: any }>('/auth/profile')
      .then((res) => {
        setAdmin(res.data);
        setChecking(false);
      })
      .catch(() => {
        tokenStore.clear();
        router.replace('/admin/login');
      });
  }, [isLoginPage, router, setAdmin]);

  if (isLoginPage) return <>{children}</>;

  if (checking) {
    return <div className="min-h-screen flex items-center justify-center text-ink-muted">Loading...</div>;
  }

  return (
    <div className="flex bg-cream min-h-screen">
      <AdminSidebar />
      <main className="flex-1 p-6 md:p-10 overflow-x-hidden">{children}</main>
    </div>
  );
}
