'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { adminFetch } from '@/lib/admin-api';
import { assetUrl } from '@/lib/api';
import { toast } from '@/store/toast-store';
import type { Settings } from '@/types';

const EMPTY_FORM = {
  siteName: '',
  whatsappNumber: '',
  contactPhone: '',
  contactEmail: '',
  address: '',
  facebookUrl: '',
  instagramUrl: '',
  twitterUrl: '',
  youtubeUrl: '',
  seoTitle: '',
  seoDescription: '',
  metaKeywords: '',
  freeShippingText: '',
};

export default function AdminSettingsPage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(EMPTY_FORM);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [faviconFile, setFaviconFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const { data: settings } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: () => adminFetch<{ data: Settings }>('/settings').then((r) => r.data),
  });

  useEffect(() => {
    if (settings) {
      setForm({
        siteName: settings.siteName || '',
        whatsappNumber: settings.whatsappNumber || '',
        contactPhone: settings.contactPhone || '',
        contactEmail: settings.contactEmail || '',
        address: settings.address || '',
        facebookUrl: settings.facebookUrl || '',
        instagramUrl: settings.instagramUrl || '',
        twitterUrl: settings.twitterUrl || '',
        youtubeUrl: settings.youtubeUrl || '',
        seoTitle: settings.seoTitle || '',
        seoDescription: settings.seoDescription || '',
        metaKeywords: settings.metaKeywords || '',
        freeShippingText: settings.freeShippingText || '',
      });
    }
  }, [settings]);

  const set = (key: keyof typeof EMPTY_FORM, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleSave = async () => {
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([key, value]) => fd.append(key, value));
      if (logoFile) fd.append('logo', logoFile);
      if (faviconFile) fd.append('favicon', faviconFile);
      await adminFetch('/settings', { method: 'PATCH', body: fd, isFormData: true });
      toast({ title: 'Settings saved', variant: 'success' });
      queryClient.invalidateQueries({ queryKey: ['admin-settings'] });
    } catch (err: any) {
      toast({ title: 'Could not save settings', description: err.message, variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-3xl text-ink mb-8">Settings</h1>

      <div className="space-y-6">
        <Card>
          <CardContent className="p-6 space-y-4">
            <h2 className="font-display text-lg text-ink">General</h2>
            <div>
              <Label>Site Name</Label>
              <Input value={form.siteName} onChange={(e) => set('siteName', e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Logo</Label>
                {settings?.logo && (
                  <div className="relative h-12 w-12 mb-2 rounded bg-beige-light overflow-hidden">
                    <Image src={assetUrl(settings.logo)} alt="Logo" fill className="object-contain" />
                  </div>
                )}
                <Input type="file" accept="image/*" onChange={(e) => setLogoFile(e.target.files?.[0] || null)} />
              </div>
              <div>
                <Label>Favicon</Label>
                {settings?.favicon && (
                  <div className="relative h-12 w-12 mb-2 rounded bg-beige-light overflow-hidden">
                    <Image src={assetUrl(settings.favicon)} alt="Favicon" fill className="object-contain" />
                  </div>
                )}
                <Input type="file" accept="image/*" onChange={(e) => setFaviconFile(e.target.files?.[0] || null)} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 space-y-4">
            <h2 className="font-display text-lg text-ink">Contact &amp; WhatsApp</h2>
            <div>
              <Label>Seller WhatsApp Number (with country code)</Label>
              <Input value={form.whatsappNumber} onChange={(e) => set('whatsappNumber', e.target.value)} placeholder="919999999999" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Contact Phone</Label>
                <Input value={form.contactPhone} onChange={(e) => set('contactPhone', e.target.value)} />
              </div>
              <div>
                <Label>Contact Email</Label>
                <Input type="email" value={form.contactEmail} onChange={(e) => set('contactEmail', e.target.value)} />
              </div>
            </div>
            <div>
              <Label>Address</Label>
              <Textarea value={form.address} onChange={(e) => set('address', e.target.value)} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 space-y-4">
            <h2 className="font-display text-lg text-ink">Social Links</h2>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Facebook</Label><Input value={form.facebookUrl} onChange={(e) => set('facebookUrl', e.target.value)} /></div>
              <div><Label>Instagram</Label><Input value={form.instagramUrl} onChange={(e) => set('instagramUrl', e.target.value)} /></div>
              <div><Label>Twitter / X</Label><Input value={form.twitterUrl} onChange={(e) => set('twitterUrl', e.target.value)} /></div>
              <div><Label>YouTube</Label><Input value={form.youtubeUrl} onChange={(e) => set('youtubeUrl', e.target.value)} /></div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 space-y-4">
            <h2 className="font-display text-lg text-ink">SEO</h2>
            <div><Label>SEO Title</Label><Input value={form.seoTitle} onChange={(e) => set('seoTitle', e.target.value)} /></div>
            <div><Label>SEO Description</Label><Textarea value={form.seoDescription} onChange={(e) => set('seoDescription', e.target.value)} /></div>
            <div><Label>Meta Keywords</Label><Input value={form.metaKeywords} onChange={(e) => set('metaKeywords', e.target.value)} /></div>
            <div><Label>Free Shipping Text</Label><Input value={form.freeShippingText} onChange={(e) => set('freeShippingText', e.target.value)} /></div>
          </CardContent>
        </Card>

        <Button variant="primary" size="lg" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save Settings'}
        </Button>
      </div>
    </div>
  );
}
