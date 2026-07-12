'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Copy, Pencil, Plus, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Pagination } from '@/components/shared/pagination';
import { adminFetch } from '@/lib/admin-api';
import { assetUrl } from '@/lib/api';
import { formatPrice } from '@/lib/format';
import { toast } from '@/store/toast-store';
import type { PaginationMeta, Product } from '@/types';

export default function AdminProductsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const page = searchParams.get('page') || '1';
  const search = searchParams.get('search') || '';

  const { data, isLoading } = useQuery({
    queryKey: ['admin-products', page, search],
    queryFn: () =>
      adminFetch<{ data: Product[]; meta: PaginationMeta }>('/products/admin/all', {
        params: { page, limit: 15, search },
      }),
  });

  const handleSearch = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set('search', value);
    else params.delete('search');
    params.delete('page');
    router.push(`/admin/products?${params.toString()}`);
  };

  const handleDuplicate = async (product: Product) => {
    try {
      await adminFetch(`/products/${product.id}/duplicate`, { method: 'POST' });
      toast({ title: 'Product duplicated', variant: 'success' });
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
    } catch (err: any) {
      toast({ title: 'Could not duplicate', description: err.message, variant: 'error' });
    }
  };

  const handleDelete = async (product: Product) => {
    if (!confirm(`Delete product "${product.name}"?`)) return;
    try {
      await adminFetch(`/products/${product.id}`, { method: 'DELETE' });
      toast({ title: 'Product deleted', variant: 'success' });
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
    } catch (err: any) {
      toast({ title: 'Could not delete product', description: err.message, variant: 'error' });
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-3xl text-ink">Products</h1>
        <Button variant="primary" asChild>
          <Link href="/admin/products/new"><Plus className="h-4 w-4" /> Add Product</Link>
        </Button>
      </div>

      <Input
        placeholder="Search by name or SKU..."
        defaultValue={search}
        onKeyDown={(e) => e.key === 'Enter' && handleSearch((e.target as HTMLInputElement).value)}
        className="max-w-sm mb-6"
      />

      <div className="bg-white rounded-2xl border border-ink/10 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-beige-light text-ink-muted text-xs uppercase tracking-wide">
            <tr>
              <th className="text-left p-4">Product</th>
              <th className="text-left p-4">Category</th>
              <th className="text-left p-4">Price</th>
              <th className="text-left p-4">Stock</th>
              <th className="text-left p-4">Status</th>
              <th className="text-right p-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/5">
            {isLoading ? (
              <tr><td colSpan={6} className="p-6 text-center text-ink-muted">Loading...</td></tr>
            ) : data?.data.length === 0 ? (
              <tr><td colSpan={6} className="p-6 text-center text-ink-muted">No products found.</td></tr>
            ) : (
              data?.data.map((product) => (
                <tr key={product.id}>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="relative h-11 w-11 rounded-lg overflow-hidden bg-beige-light shrink-0">
                        <Image src={assetUrl(product.images?.[0]?.url)} alt={product.name} fill className="object-cover" />
                      </div>
                      <div>
                        <p className="font-medium text-ink line-clamp-1">{product.name}</p>
                        <p className="text-xs text-ink-muted">{product.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-ink-light">{(product as any).category?.name}</td>
                  <td className="p-4 text-ink font-medium">{formatPrice(product.price)}</td>
                  <td className="p-4">
                    <span className={product.stock <= (product.lowStockAlert ?? 5) ? 'text-red-600 font-medium' : 'text-ink'}>
                      {product.stock}
                    </span>
                  </td>
                  <td className="p-4">
                    <Badge variant={product.isActive ? 'success' : 'outline'}>
                      {product.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td className="p-4">
                    <div className="flex justify-end gap-1">
                      <Button size="icon" variant="ghost" asChild>
                        <Link href={`/admin/products/${product.id}`}><Pencil className="h-4 w-4" /></Link>
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => handleDuplicate(product)}>
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" className="text-red-600" onClick={() => handleDelete(product)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {data?.meta && <Pagination meta={data.meta} basePath="/admin/products" />}
    </div>
  );
}
