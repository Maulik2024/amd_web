import { Pagination } from '@/components/shared/pagination';
import { ProductCard } from '@/components/shared/product-card';
import { ProductFilters } from '@/components/shared/product-filters';
import { apiFetch } from '@/lib/api';
import type { ApiListResponse, ApiResponse, Category, Product } from '@/types';

export const metadata = { title: 'Shop All Products - Amd Marketing' };

interface PageProps {
  searchParams: Promise<Record<string, string | undefined>>;
}

export default async function ProductsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = params.page || '1';

  const [productsRes, categoriesRes] = await Promise.all([
    apiFetch<ApiListResponse<Product>>('/products', {
      params: {
        page,
        limit: 12,
        search: params.search,
        categorySlug: params.category,
        minPrice: params.minPrice,
        maxPrice: params.maxPrice,
        isFeatured: params.isFeatured,
        isTrending: params.isTrending,
        isBestSeller: params.isBestSeller,
        isNewArrival: params.isNewArrival,
        sort: params.sort,
      },
    }),
    apiFetch<ApiResponse<Category[]>>('/categories'),
  ]);

  const products = productsRes.data;
  const meta = productsRes.meta;
  const categories = categoriesRes.data;

  const activeCategory = categories.find((c) => c.slug === params.category);
  const heading = params.search
    ? `Results for "${params.search}"`
    : activeCategory
      ? activeCategory.name
      : 'Shop All Products';

  return (
    <div className="container-px py-12">
      <div className="mb-8">
        <p className="eyebrow mb-2">Shop</p>
        <h1 className="font-display text-3xl md:text-4xl text-ink">{heading}</h1>
        <p className="text-ink-muted text-sm mt-2">{meta.total} product{meta.total !== 1 ? 's' : ''} found</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-10">
        <aside>
          <ProductFilters categories={categories} />
        </aside>

        <div>
          {products.length === 0 ? (
            <div className="text-center py-20">
              <p className="font-display text-xl text-ink mb-2">No products found</p>
              <p className="text-ink-muted text-sm">Try adjusting your filters or search term.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
          <Pagination meta={meta} basePath="/products" />
        </div>
      </div>
    </div>
  );
}
