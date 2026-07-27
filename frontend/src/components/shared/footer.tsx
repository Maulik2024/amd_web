'use client';

import Link from 'next/link';
import { Facebook, Instagram, Mail, MapPin, Phone, Twitter, Youtube } from 'lucide-react';
// import { useState } from 'react';
import { getSiteName } from '@/lib/site';
import type { Settings } from '@/types';
// import { toast } from '@/store/toast-store';
// import { Button } from '../ui/button';
// import { Input } from '../ui/input';

export function Footer({ settings }: { settings: Settings | null }) {
  // const [email, setEmail] = useState('');

  // const handleSubscribe = (e: React.FormEvent) => {
  //   e.preventDefault();
  //   if (!email.trim()) return;
  //   toast({ title: 'Subscribed!', description: "You're on the list for exclusive offers.", variant: 'success' });
  //   setEmail('');
  // };

  const siteName = getSiteName(settings?.siteName);

  return (
    <footer className="bg-ink text-cream mt-24">
      <div className="container-px py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          <div>
            <h3 className="font-display text-2xl mb-3">{siteName}</h3>
            <p className="text-sm text-cream/70 mb-5 max-w-xs">
              {settings?.seoDescription ||
                'Premium personal care and beauty essentials, sourced for everyday radiance.'}
            </p>
            <div className="flex gap-3">
              {settings?.facebookUrl && (
                <a href={settings.facebookUrl} target="_blank" rel="noreferrer" className="p-2 rounded-full bg-cream/10 hover:bg-rose-500 transition-colors">
                  <Facebook className="h-4 w-4" />
                </a>
              )}
              {settings?.instagramUrl && (
                <a href={settings.instagramUrl} target="_blank" rel="noreferrer" className="p-2 rounded-full bg-cream/10 hover:bg-rose-500 transition-colors">
                  <Instagram className="h-4 w-4" />
                </a>
              )}
              {settings?.twitterUrl && (
                <a href={settings.twitterUrl} target="_blank" rel="noreferrer" className="p-2 rounded-full bg-cream/10 hover:bg-rose-500 transition-colors">
                  <Twitter className="h-4 w-4" />
                </a>
              )}
              {settings?.youtubeUrl && (
                <a href={settings.youtubeUrl} target="_blank" rel="noreferrer" className="p-2 rounded-full bg-cream/10 hover:bg-rose-500 transition-colors">
                  <Youtube className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>

          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] text-cream/50 mb-4">Shop</h4>
            <ul className="space-y-2.5 text-sm text-cream/80">
              <li><Link href="/products" className="hover:text-rose-300">All Products</Link></li>
              <li><Link href="/products?isBestSeller=true" className="hover:text-rose-300">Best Sellers</Link></li>
              <li><Link href="/products?isNewArrival=true" className="hover:text-rose-300">New Arrivals</Link></li>
              <li><Link href="/products?isTrending=true" className="hover:text-rose-300">Trending</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] text-cream/50 mb-4">Contact</h4>
            <ul className="space-y-2.5 text-sm text-cream/80">
              {settings?.contactPhone && (
                <li className="flex items-center gap-2"><Phone className="h-3.5 w-3.5" /> {settings.contactPhone}</li>
              )}
              {settings?.contactEmail && (
                <li className="flex items-center gap-2"><Mail className="h-3.5 w-3.5" /> {settings.contactEmail}</li>
              )}
              {settings?.address && (
                <li className="flex items-start gap-2"><MapPin className="h-3.5 w-3.5 mt-0.5 shrink-0" /> {settings.address}</li>
              )}
            </ul>
          </div>

          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] text-cream/50 mb-4">Stay in the glow</h4>
            {/* <p className="text-sm text-cream/70 mb-3">Subscribe for offers and new arrivals.</p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <Input
                type="email"
                required
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-cream/10 border-cream/20 text-cream placeholder:text-cream/40"
              />
              <Button type="submit" variant="primary" size="default">Join</Button>
            </form> */}
          </div>
        </div>

        <div className="border-t border-cream/10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-cream/50">
          <p>© {new Date().getFullYear()} {siteName}. All rights reserved.</p>
          <p>Wholesale &amp; bulk orders welcome for retailers and businesses.</p>
        </div>
      </div>
    </footer>
  );
}
