'use client';

import { useState } from 'react';
import { toast } from '@/store/toast-store';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

export function NewsletterBanner() {
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    toast({ title: 'You are subscribed!', description: 'Look out for offers in your inbox.', variant: 'success' });
    setEmail('');
  };

  return (
    <section className="relative overflow-hidden bg-rose-500 py-16 md:py-20">
      <div className="glow-blob w-72 h-72 -top-16 -right-10 bg-white/10" />
      <div className="container-px relative text-center max-w-xl mx-auto">
        <h2 className="font-display text-3xl md:text-4xl text-white mb-3">Get 10% off your first order</h2>
        <p className="text-white/85 mb-7">Join our list for early access to new launches and business offers.</p>
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
          <Input
            type="email"
            required
            placeholder="Your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="bg-white/95 border-transparent"
          />
          <Button type="submit" variant="default" className="bg-ink hover:bg-ink/90 shrink-0">
            Subscribe
          </Button>
        </form>
      </div>
    </section>
  );
}
