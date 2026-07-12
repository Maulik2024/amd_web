'use client';

import { useQuery } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import { ProductForm } from '@/components/admin/product-form';
import { adminFetch } from '@/lib/admin-api';
import type { Product } from '@/types';

export default function EditProductPage() {
  const params = useParams<{ id: string }>();

  const { data: product, isLoading } = useQuery({
    queryKey: ['admin-product', params.id],
    queryFn: () => adminFetch<{ data: Product }>(`/products/${params.id}`).then((r) => r.data),
  });

  return (
    <div>
      <h1 className="font-display text-3xl text-ink mb-8">Edit Product</h1>
      {isLoading ? <p className="text-ink-muted">Loading...</p> : product && <ProductForm product={product} />}
    </div>
  );
}
