import type { MetadataRoute } from 'next';
import { apiFetch } from '@/lib/api';
import type { ApiResponse, Category, Product } from '@/types';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: 'daily', priority: 1 },
    { url: `${base}/products`, changeFrequency: 'daily', priority: 0.9 },
  ];

  try {
    const [productsRes, categoriesRes] = await Promise.all([
      apiFetch<ApiResponse<Product[]> & { meta?: unknown }>('/products', { params: { limit: 100 } }),
      apiFetch<ApiResponse<Category[]>>('/categories'),
    ]);

    const productRoutes: MetadataRoute.Sitemap = (productsRes.data || []).map((p) => ({
      url: `${base}/products/${p.slug}`,
      changeFrequency: 'weekly',
      priority: 0.7,
    }));

    const categoryRoutes: MetadataRoute.Sitemap = (categoriesRes.data || []).map((c) => ({
      url: `${base}/products?category=${c.slug}`,
      changeFrequency: 'weekly',
      priority: 0.6,
    }));

    return [...staticRoutes, ...productRoutes, ...categoryRoutes];
  } catch {
    return staticRoutes;
  }
}
