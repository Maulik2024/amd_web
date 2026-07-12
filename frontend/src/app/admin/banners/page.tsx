'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import Image from 'next/image';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { adminFetch } from '@/lib/admin-api';
import { assetUrl } from '@/lib/api';
import { toast } from '@/store/toast-store';
import type { Banner } from '@/types';

const EMPTY_FORM = { title: '', subtitle: '', link: '', position: 'HOME_DESKTOP' as const, sortOrder: 0 };

export default function AdminBannersPage() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Banner | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const { data: banners, isLoading } = useQuery({
    queryKey: ['admin-banners'],
    queryFn: () => adminFetch<{ data: Banner[] }>('/banners/admin/all').then((r) => r.data),
  });

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setImageFile(null);
    setDialogOpen(true);
  };

  const openEdit = (banner: Banner) => {
    setEditing(banner);
    setForm({
      title: banner.title,
      subtitle: banner.subtitle || '',
      link: banner.link || '',
      position: banner.position as 'HOME_DESKTOP',
      sortOrder: banner.sortOrder,
    });
    setImageFile(null);
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!editing && !imageFile) {
      toast({ title: 'Banner image is required', variant: 'error' });
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('subtitle', form.subtitle);
      fd.append('link', form.link);
      fd.append('position', form.position);
      fd.append('sortOrder', String(form.sortOrder));
      if (imageFile) fd.append('image', imageFile);

      if (editing) {
        await adminFetch(`/banners/${editing.id}`, { method: 'PATCH', body: fd, isFormData: true });
        toast({ title: 'Banner updated', variant: 'success' });
      } else {
        await adminFetch('/banners', { method: 'POST', body: fd, isFormData: true });
        toast({ title: 'Banner created', variant: 'success' });
      }
      queryClient.invalidateQueries({ queryKey: ['admin-banners'] });
      setDialogOpen(false);
    } catch (err: any) {
      toast({ title: 'Could not save banner', description: err.message, variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (banner: Banner) => {
    if (!confirm(`Delete banner "${banner.title}"?`)) return;
    try {
      await adminFetch(`/banners/${banner.id}`, { method: 'DELETE' });
      toast({ title: 'Banner deleted', variant: 'success' });
      queryClient.invalidateQueries({ queryKey: ['admin-banners'] });
    } catch (err: any) {
      toast({ title: 'Could not delete banner', description: err.message, variant: 'error' });
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-3xl text-ink">Banners</h1>
        <Button variant="primary" onClick={openCreate}><Plus className="h-4 w-4" /> Add Banner</Button>
      </div>

      {isLoading ? (
        <p className="text-ink-muted">Loading...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {banners?.map((banner) => (
            <Card key={banner.id} className="overflow-hidden">
              <div className="relative h-36 bg-beige-light">
                <Image src={assetUrl(banner.image)} alt={banner.title} fill className="object-cover" />
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-display text-ink">{banner.title}</h3>
                  <Badge variant={banner.isActive ? 'success' : 'outline'}>{banner.isActive ? 'Active' : 'Inactive'}</Badge>
                </div>
                <p className="text-xs text-ink-muted mb-3">{banner.position.replace('_', ' ')}</p>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => openEdit(banner)} className="flex-1">
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => handleDelete(banner)} className="text-red-600">
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Edit Banner' : 'Add Banner'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Title *</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div>
              <Label>Subtitle</Label>
              <Input value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} />
            </div>
            <div>
              <Label>Link URL</Label>
              <Input value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} placeholder="/products?category=face-care" />
            </div>
            <div>
              <Label>Position</Label>
              <Select value={form.position} onValueChange={(v) => setForm({ ...form, position: v as any })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="HOME_DESKTOP">Home - Desktop</SelectItem>
                  <SelectItem value="HOME_MOBILE">Home - Mobile</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Banner Image {editing ? '' : '*'}</Label>
              <Input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
            </div>
            <div>
              <Label>Sort Order</Label>
              <Input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} />
            </div>
            <Button variant="primary" className="w-full" onClick={handleSave} disabled={saving || !form.title}>
              {saving ? 'Saving...' : 'Save Banner'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
