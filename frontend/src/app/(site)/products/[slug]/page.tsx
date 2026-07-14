import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AddToCartSection } from '@/components/shared/add-to-cart-section';
import { ProductGallery } from '@/components/shared/product-gallery';
import { ProductSection } from '@/components/shared/product-section';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { apiFetch, ApiError } from '@/lib/api';
import { formatPrice } from '@/lib/format';
import type { ApiResponse, Product } from '@/types';

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function getProduct(slug: string): Promise<Product | null> {
  try {
    const res = await apiFetch<ApiResponse<Product>>(`/products/slug/${slug}`);
    return res.data;
  } catch (err) {
    if (err instanceof ApiError && err.statusCode === 404) return null;
    throw err;
  }
}

async function getRelated(productId: string): Promise<Product[]> {
  try {
    const res = await apiFetch<ApiResponse<Product[]>>(`/products/${productId}/related`);
    return res.data;
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: 'Product Not Found' };
  return {
    title: product.seoTitle || `${product.name} - Amd Marketing`,
    description: product.seoDescription || product.shortDescription || undefined,
    keywords: product.metaKeywords || undefined,
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const related = await getRelated(product.id);
  const price = Number(product.price);
  const compareAt = product.compareAtPrice ? Number(product.compareAtPrice) : null;
  const discount =
    compareAt && compareAt > price ? Math.round(((compareAt - price) / compareAt) * 100) : null;

  return (
    <div className="container-px py-10 md:py-14">
      <nav className="text-xs text-ink-muted mb-8 flex items-center gap-2">
        <Link href="/" className="hover:text-rose-600">Home</Link>
        <span>/</span>
        <Link href="/products" className="hover:text-rose-600">Shop</Link>
        <span>/</span>
        <Link href={`/products?category=${product.category.slug}`} className="hover:text-rose-600">
          {product.category.name}
        </Link>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-20">
        <ProductGallery images={product.images} productName={product.name} />

        <div>
          <p className="eyebrow mb-3">{product.category.name}</p>
          <h1 className="font-display text-3xl md:text-4xl text-ink mb-3">{product.name}</h1>

          <div className="flex items-center gap-2 mb-2">
            {product.isBestSeller && <Badge variant="rose">Best Seller</Badge>}
            {product.isNewArrival && <Badge variant="rose">New Arrival</Badge>}
            {product.isTrending && <Badge variant="rose">Trending</Badge>}
          </div>

          <p className="text-xs text-ink-muted mb-4">SKU: {product.sku}</p>

          <div className="flex items-center gap-3 mb-5">
            <span className="text-2xl font-semibold text-ink">{formatPrice(price)}</span>
            {compareAt && compareAt > price && (
              <>
                <span className="text-lg text-ink-muted line-through">{formatPrice(compareAt)}</span>
                <Badge variant="default">{discount}% Off</Badge>
              </>
            )}
          </div>

          {product.shortDescription && (
            <p className="text-ink-light mb-6 leading-relaxed">{product.shortDescription}</p>
          )}

          <p className="text-sm mb-6">
            {product.stock > 0 ? (
              <span className="text-emerald-700 font-medium">
                In Stock {product.stock <= 10 && `(only ${product.stock} left)`}
              </span>
            ) : (
              <span className="text-red-600 font-medium">Out of Stock</span>
            )}
          </p>

          <AddToCartSection product={product} />

          <dl className="grid grid-cols-2 gap-y-2 mt-8 pt-6 border-t border-ink/10 text-sm">
            {product.weight && (
              <>
                <dt className="text-ink-muted">Weight / Volume</dt>
                <dd className="text-ink">{product.weight}</dd>
              </>
            )}
            {product.unit && (
              <>
                <dt className="text-ink-muted">Unit</dt>
                <dd className="text-ink capitalize">{product.unit}</dd>
              </>
            )}
            <dt className="text-ink-muted">Category</dt>
            <dd className="text-ink">{product.category.name}</dd>
          </dl>
        </div>
      </div>

      <Tabs defaultValue="description" className="max-w-4xl">
        <TabsList>
          <TabsTrigger value="description">Description</TabsTrigger>
          {product.benefits && <TabsTrigger value="benefits">Benefits</TabsTrigger>}
          {product.ingredients && <TabsTrigger value="ingredients">Ingredients</TabsTrigger>}
          {product.howToUse && <TabsTrigger value="howtouse">How To Use</TabsTrigger>}
        </TabsList>
        <TabsContent value="description">
          <p className="text-ink-light leading-relaxed whitespace-pre-line">
            {product.description || 'No description available.'}
          </p>
        </TabsContent>
        {product.benefits && (
          <TabsContent value="benefits">
            <p className="text-ink-light leading-relaxed whitespace-pre-line">{product.benefits}</p>
          </TabsContent>
        )}
        {product.ingredients && (
          <TabsContent value="ingredients">
            <p className="text-ink-light leading-relaxed whitespace-pre-line">{product.ingredients}</p>
          </TabsContent>
        )}
        {product.howToUse && (
          <TabsContent value="howtouse">
            <p className="text-ink-light leading-relaxed whitespace-pre-line">{product.howToUse}</p>
          </TabsContent>
        )}
      </Tabs>

      <ProductSection
        eyebrow="You May Also Like"
        title="Related Products"
        products={related}
        viewAllHref={`/products?category=${product.category.slug}`}
      />
    </div>
  );
}
