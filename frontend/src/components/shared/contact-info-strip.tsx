import { Mail, MapPin, Phone } from 'lucide-react';
import type { Settings } from '@/types';

export function ContactInfoStrip({ settings }: { settings: Settings | null }) {
  if (!settings) return null;
  return (
    <section className="container-px pb-16">
      <div className="rounded-2xl bg-beige-light p-8 md:p-10 grid grid-cols-1 md:grid-cols-3 gap-6 text-center md:text-left">
        {settings.contactPhone && (
          <div className="flex flex-col md:flex-row items-center md:items-start gap-3">
            <div className="h-11 w-11 rounded-full bg-white flex items-center justify-center shrink-0">
              <Phone className="h-5 w-5 text-rose-500" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-ink-muted mb-1">Call Us</p>
              <p className="text-ink font-medium">{settings.contactPhone}</p>
            </div>
          </div>
        )}
        {settings.contactEmail && (
          <div className="flex flex-col md:flex-row items-center md:items-start gap-3">
            <div className="h-11 w-11 rounded-full bg-white flex items-center justify-center shrink-0">
              <Mail className="h-5 w-5 text-rose-500" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-ink-muted mb-1">Email Us</p>
              <p className="text-ink font-medium">{settings.contactEmail}</p>
            </div>
          </div>
        )}
        {settings.address && (
          <div className="flex flex-col md:flex-row items-center md:items-start gap-3">
            <div className="h-11 w-11 rounded-full bg-white flex items-center justify-center shrink-0">
              <MapPin className="h-5 w-5 text-rose-500" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-ink-muted mb-1">Visit Us</p>
              <p className="text-ink font-medium">{settings.address}</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
