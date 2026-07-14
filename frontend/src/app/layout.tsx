import type { Metadata } from 'next';
import { Fraunces, Manrope } from 'next/font/google';
import { Providers } from '@/components/providers';
import { Toaster } from '@/components/ui/toaster';
import { apiFetch } from '@/lib/api';
import { getSiteName } from '@/lib/site';
import type { ApiResponse, Settings } from '@/types';
import './globals.css';

const display = Fraunces({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
});

const sans = Manrope({
  subsets: ['latin'],
  variable: '--font-sans',
  weight: ['400', '500', '600', '700', '800'],
});

async function getSettings(): Promise<Settings | null> {
  try {
    const res = await apiFetch<ApiResponse<Settings>>('/settings');
    return res.data;
  } catch {
    return null;
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return {
    title: settings?.seoTitle || getSiteName(settings?.siteName),
    description:
      settings?.seoDescription ||
      'Premium personal care and beauty products for business and retail ordering.',
    keywords: settings?.metaKeywords || undefined,
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>
        <Providers>
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}

