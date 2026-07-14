import { Footer } from '@/components/shared/footer';
import { Header } from '@/components/shared/header';
import { apiFetch } from '@/lib/api';
import { getSiteName } from '@/lib/site';
import type { ApiResponse, Settings } from '@/types';

async function getSettings(): Promise<Settings | null> {
  try {
    const res = await apiFetch<ApiResponse<Settings>>('/settings');
    return res.data;
  } catch {
    return null;
  }
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();

  return (
    <>
      <Header siteName={getSiteName(settings?.siteName)} />
      <main className="min-h-screen">{children}</main>
      <Footer settings={settings} />
    </>
  );
}
