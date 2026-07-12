'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Package,
  Settings as SettingsIcon,
  ShoppingCart,
  Tags,
} from 'lucide-react';
import { adminFetch, tokenStore } from '@/lib/admin-api';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth-store';

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Products', href: '/admin/products', icon: Package },
  { label: 'Categories', href: '/admin/categories', icon: Tags },
  { label: 'Orders', href: '/admin/orders', icon: ShoppingCart },
  { label: 'Banners', href: '/admin/banners', icon: ImageIcon },
  { label: 'Settings', href: '/admin/settings', icon: SettingsIcon },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const admin = useAuthStore((s) => s.admin);
  const setAdmin = useAuthStore((s) => s.setAdmin);

  const handleLogout = async () => {
    try {
      await adminFetch('/auth/logout', { method: 'POST' });
    } catch {
      // ignore - logging out locally regardless
    }
    tokenStore.clear();
    setAdmin(null);
    router.push('/admin/login');
  };

  return (
    <aside className="w-64 shrink-0 bg-ink text-cream flex flex-col h-screen sticky top-0">
      <div className="p-6 border-b border-cream/10">
        <p className="font-display text-xl">Admin Panel</p>
        {admin && <p className="text-xs text-cream/50 mt-1">{admin.email}</p>}
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors',
                active ? 'bg-rose-500 text-white' : 'text-cream/70 hover:bg-cream/10 hover:text-cream',
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-cream/10">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-cream/70 hover:bg-cream/10 hover:text-cream w-full"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </aside>
  );
}
