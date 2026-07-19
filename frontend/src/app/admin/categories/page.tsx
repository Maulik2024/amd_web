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
import { Textarea } from '@/components/ui/textarea';
import { adminFetch } from '@/lib/admin-api';
import { assetUrl } from '@/lib/api';
import { toast } from '@/store/toast-store';
import type { Category } from '@/types';

export default function AdminCategoriesPage() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState({ name: '', description: '', seoTitle: '', seoDescription: '', sortOrder: 0 });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const { data: categories, isLoading } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: () => adminFetch<{ data: Category[] }>('/categories/admin/all').then((r) => r.data),
  });

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', description: '', seoTitle: '', seoDescription: '', sortOrder: 0 });
    setImageFile(null);
    setDialogOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setForm({
      name: cat.name,
      description: cat.description || '',
      seoTitle: cat.seoTitle || '',
      seoDescription: cat.seoDescription || '',
      sortOrder: cat.sortOrder,
    });
    setImageFile(null);
    setDialogOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('description', form.description);
      fd.append('seoTitle', form.seoTitle);
      fd.append('seoDescription', form.seoDescription);
      fd.append('sortOrder', String(form.sortOrder));
      if (imageFile) fd.append('image', imageFile);

      if (editing) {
        await adminFetch(`/categories/${editing.id}`, { method: 'PATCH', body: fd, isFormData: true });
        toast({ title: 'Category updated', variant: 'success' });
      } else {
        await adminFetch('/categories', { method: 'POST', body: fd, isFormData: true });
        toast({ title: 'Category created', variant: 'success' });
      }
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      setDialogOpen(false);
    } catch (err: any) {
      toast({ title: 'Failed to save category', description: err.message, variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat: Category) => {
    if (!confirm(`Delete category "${cat.name}"?`)) return;
    try {
      await adminFetch(`/categories/${cat.id}`, { method: 'DELETE' });
      toast({ title: 'Category deleted', variant: 'success' });
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
    } catch (err: any) {
      toast({ title: 'Could not delete category', description: err.message, variant: 'error' });
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-3xl text-ink">Categories</h1>
        <Button variant="primary" onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add Category
        </Button>
      </div>

      {isLoading ? (
        <p className="text-ink-muted">Loading...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {categories?.map((cat) => (
            <Card key={cat.id} className="overflow-hidden">
              <div className="relative h-32 bg-beige-light">
                <Image src={assetUrl(cat.image)} alt={cat.name} fill className="object-cover" />
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-display text-ink">{cat.name}</h3>
                  <Badge variant={cat.isActive ? 'success' : 'outline'}>
                    {cat.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
                <p className="text-xs text-ink-muted mb-3">{cat._count?.products ?? 0} products</p>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => openEdit(cat)} className="flex-1">
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => handleDelete(cat)} className="text-red-600">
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
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Category' : 'Add Category'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Name *</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div>
              <Label>Category Image {!editing && '*'}</Label>
              <Input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
            </div>
            <div>
              <Label>Sort Order</Label>
              <Input
                type="number"
                value={form.sortOrder}
                onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
              />
            </div>
            {/* SEO Title and SEO Description controls temporarily hidden
            <div>
              <Label>SEO Title</Label>
              <Input value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} />
            </div>
            <div>
              <Label>SEO Description</Label>
              <Textarea
                value={form.seoDescription}
                onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
              />
            </div>
            */}
            <Button
              variant="primary"
              className="w-full"
              onClick={handleSave}
              disabled={saving || !form.name || (!editing && !imageFile)}
            >
              {saving ? 'Saving...' : 'Save Category'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
