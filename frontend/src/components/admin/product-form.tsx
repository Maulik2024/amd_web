'use client';

import { useQuery } from '@tanstack/react-query';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Star, Trash2, Upload } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { adminFetch } from '@/lib/admin-api';
import { assetUrl } from '@/lib/api';
import { toast } from '@/store/toast-store';
import type { Category, Product } from '@/types';

interface ProductFormValues {
  name: string;
  sku: string;
  categoryId: string;
  price: string;
  compareAtPrice: string;
  stock: string;
  lowStockAlert: string;
  unit: string;
  weight: string;
  shortDescription: string;
  description: string;
  benefits: string;
  ingredients: string;
  howToUse: string;
  isFeatured: boolean;
  isTrending: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isActive: boolean;
  seoTitle: string;
  seoDescription: string;
  metaKeywords: string;
}

const EMPTY_FORM: ProductFormValues = {
  name: '',
  sku: '',
  categoryId: '',
  price: '',
  compareAtPrice: '',
  stock: '0',
  lowStockAlert: '5',
  unit: 'piece',
  weight: '',
  shortDescription: '',
  description: '',
  benefits: '',
  ingredients: '',
  howToUse: '',
  isFeatured: false,
  isTrending: false,
  isBestSeller: false,
  isNewArrival: false,
  isActive: true,
  seoTitle: '',
  seoDescription: '',
  metaKeywords: '',
};

export function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const [form, setForm] = useState<ProductFormValues>(EMPTY_FORM);
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);
  const [images, setImages] = useState(product?.images || []);

  const { data: categories } = useQuery({
    queryKey: ['admin-categories-select'],
    queryFn: () => adminFetch<{ data: Category[] }>('/categories/admin/all').then((r) => r.data),
  });

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name,
        sku: product.sku,
        categoryId: product.category.id,
        price: String(product.price),
        compareAtPrice: product.compareAtPrice ? String(product.compareAtPrice) : '',
        stock: String(product.stock),
        lowStockAlert: String(product.lowStockAlert ?? 5),
        unit: product.unit || 'piece',
        weight: product.weight || '',
        shortDescription: product.shortDescription || '',
        description: product.description || '',
        benefits: product.benefits || '',
        ingredients: product.ingredients || '',
        howToUse: product.howToUse || '',
        isFeatured: product.isFeatured,
        isTrending: product.isTrending,
        isBestSeller: product.isBestSeller,
        isNewArrival: product.isNewArrival,
        isActive: product.isActive ?? true,
        seoTitle: product.seoTitle || '',
        seoDescription: product.seoDescription || '',
        metaKeywords: product.metaKeywords || '',
      });
      setImages(product.images);
    }
  }, [product]);

  const set = <K extends keyof ProductFormValues>(key: K, value: ProductFormValues[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleSave = async () => {
    if (!form.name || !form.categoryId || !form.price) {
      toast({ title: 'Please fill required fields', description: 'Name, category and price are required', variant: 'error' });
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        fd.append(key, typeof value === 'boolean' ? String(value) : value);
      });
      newFiles.forEach((file) => fd.append('images', file));

      if (product) {
        await adminFetch(`/products/${product.id}`, { method: 'PATCH', body: fd, isFormData: true });
        toast({ title: 'Product updated', variant: 'success' });
      } else {
        await adminFetch('/products', { method: 'POST', body: fd, isFormData: true });
        toast({ title: 'Product created', variant: 'success' });
      }
      router.push('/admin/products');
    } catch (err: any) {
      toast({ title: 'Could not save product', description: err.message, variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteImage = async (imageId: string) => {
    if (!product) return;
    try {
      await adminFetch(`/products/${product.id}/images/${imageId}`, { method: 'DELETE' });
      setImages((imgs) => imgs.filter((i) => i.id !== imageId));
      toast({ title: 'Image removed', variant: 'success' });
    } catch (err: any) {
      toast({ title: 'Could not remove image', description: err.message, variant: 'error' });
    }
  };

  const handleSetPrimary = async (imageId: string) => {
    if (!product) return;
    try {
      await adminFetch(`/products/${product.id}/images/${imageId}/primary`, { method: 'PATCH' });
      setImages((imgs) => imgs.map((i) => ({ ...i, isPrimary: i.id === imageId })));
      toast({ title: 'Primary image updated', variant: 'success' });
    } catch (err: any) {
      toast({ title: 'Could not update', description: err.message, variant: 'error' });
    }
  };

  return (
    <div className="max-w-4xl space-y-8">
      <section className="bg-white rounded-2xl border border-ink/10 p-6">
        <h2 className="font-display text-lg text-ink mb-5">Basic Information</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="sm:col-span-2">
            <Label>Product Name *</Label>
            <Input value={form.name} onChange={(e) => set('name', e.target.value)} />
          </div>
          <div>
            <Label>SKU (auto-generated if blank)</Label>
            <Input value={form.sku} onChange={(e) => set('sku', e.target.value)} />
          </div>
          <div>
            <Label>Category *</Label>
            <Select value={form.categoryId} onValueChange={(v) => set('categoryId', v)}>
              <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
              <SelectContent>
                {categories?.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {/* Short Description control temporarily hidden
          <div className="sm:col-span-2">
            <Label>Short Description</Label>
            <Textarea value={form.shortDescription} onChange={(e) => set('shortDescription', e.target.value)} />
          </div>
          */}
          <div className="sm:col-span-2">
            <Label>Description</Label>
            <Textarea rows={4} value={form.description} onChange={(e) => set('description', e.target.value)} />
          </div>
          {/* Benefits, Ingredients and How To Use controls temporarily hidden
          <div className="sm:col-span-2">
            <Label>Benefits</Label>
            <Textarea value={form.benefits} onChange={(e) => set('benefits', e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <Label>Ingredients</Label>
            <Textarea value={form.ingredients} onChange={(e) => set('ingredients', e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <Label>How To Use</Label>
            <Textarea value={form.howToUse} onChange={(e) => set('howToUse', e.target.value)} />
          </div>
          */}
        </div>
      </section>

      <section className="bg-white rounded-2xl border border-ink/10 p-6">
        <h2 className="font-display text-lg text-ink mb-5">Pricing &amp; Inventory</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
          <div>
            <Label>Actual Price (₹) *</Label>
            <Input type="number" value={form.price} onChange={(e) => set('price', e.target.value)} />
          </div>
          <div>
            <Label>Our Price (₹)</Label>
            <Input type="number" value={form.compareAtPrice} onChange={(e) => set('compareAtPrice', e.target.value)} />
          </div>
          <div>
            <Label>Stock *</Label>
            <Input type="number" value={form.stock} onChange={(e) => set('stock', e.target.value)} />
          </div>
          <div>
            <Label>Low Stock Alert</Label>
            <Input type="number" value={form.lowStockAlert} onChange={(e) => set('lowStockAlert', e.target.value)} />
          </div>
          <div>
            <Label>Unit</Label>
            <Select value={form.unit} onValueChange={(v) => set('unit', v)}>
              <SelectTrigger><SelectValue placeholder="Select unit" /></SelectTrigger>
              <SelectContent>
                {['piece', 'ml', 'gm', 'kg', 'litre', 'pack', 'box', 'set'].map((u) => (
                  <SelectItem key={u} value={u}>{u}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Weight / Volume</Label>
            <Input value={form.weight} onChange={(e) => set('weight', e.target.value)} placeholder="100ml" />
          </div>
        </div>
      </section>

      <section className="bg-white rounded-2xl border border-ink/10 p-6">
        <h2 className="font-display text-lg text-ink mb-5">Images</h2>
        {images.length > 0 && (
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mb-4">
            {images.map((img) => (
              <div key={img.id} className="relative group aspect-square rounded-lg overflow-hidden bg-beige-light">
                <Image src={assetUrl(img.url)} alt="" fill className="object-cover" />
                {img.isPrimary && (
                  <span className="absolute top-1 left-1 bg-rose-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">
                    Primary
                  </span>
                )}
                <div className="absolute inset-0 bg-ink/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  {!img.isPrimary && (
                    <button onClick={() => handleSetPrimary(img.id)} className="p-1.5 bg-white rounded-full" title="Set primary">
                      <Star className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button onClick={() => handleDeleteImage(img.id)} className="p-1.5 bg-white rounded-full text-red-600" title="Delete">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        <label className="flex items-center justify-center gap-2 border-2 border-dashed border-ink/20 rounded-lg h-24 cursor-pointer hover:border-rose-400 transition-colors">
          <Upload className="h-4 w-4 text-ink-muted" />
          <span className="text-sm text-ink-muted">
            {newFiles.length ? `${newFiles.length} file(s) selected` : 'Click to upload images (JPG, PNG, WEBP, max 5MB each)'}
          </span>
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => setNewFiles(Array.from(e.target.files || []))}
          />
        </label>
      </section>

      <section className="bg-white rounded-2xl border border-ink/10 p-6">
        <h2 className="font-display text-lg text-ink mb-5">Labels &amp; Visibility</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {([
            ['isFeatured', 'Featured Product'],
            ['isTrending', 'Trending Product'],
            ['isBestSeller', 'Best Seller'],
            ['isNewArrival', 'New Arrival'],
            ['isActive', 'Active (visible on site)'],
          ] as const).map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 text-sm text-ink">
              <Checkbox checked={form[key]} onCheckedChange={(v) => set(key, !!v)} />
              {label}
            </label>
          ))}
        </div>
      </section>

      {/* SEO section temporarily removed
      <section className="bg-white rounded-2xl border border-ink/10 p-6">
        <h2 className="font-display text-lg text-ink mb-5">SEO</h2>
        <div className="space-y-4">
          <div>
            <Label>SEO Title</Label>
            <Input value={form.seoTitle} onChange={(e) => set('seoTitle', e.target.value)} />
          </div>
          <div>
            <Label>SEO Description</Label>
            <Textarea value={form.seoDescription} onChange={(e) => set('seoDescription', e.target.value)} />
          </div>
          <div>
            <Label>Meta Keywords</Label>
            <Input value={form.metaKeywords} onChange={(e) => set('metaKeywords', e.target.value)} placeholder="comma, separated, keywords" />
          </div>
        </div>
      </section>
      */}

      <div className="flex gap-3 pb-10">
        <Button variant="primary" size="lg" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : product ? 'Update Product' : 'Create Product'}
        </Button>
        <Button variant="outline" size="lg" onClick={() => router.push('/admin/products')}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
