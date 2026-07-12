'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import { assetUrl } from '@/lib/api';
import { formatPrice } from '@/lib/format';
import { useCartStore } from '@/store/cart-store';
import { toast } from '@/store/toast-store';
import type { Product } from '@/types';
import { Badge } from '../ui/badge';

export function ProductCard({ product }: { product: Product }) {
  const addItem = useCartStore((s) => s.addItem);
  const primaryImage = product.images?.find((i) => i.isPrimary) ?? product.images?.[0];
  const price = Number(product.price);
  const compareAt = product.compareAtPrice ? Number(product.compareAtPrice) : null;
  const discount = compareAt && compareAt > price ? Math.round(((compareAt - price) / compareAt) * 100) : null;
  const outOfStock = product.stock <= 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (outOfStock) return;
    addItem({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      sku: product.sku,
      price,
      image: primaryImage?.url ?? null,
      quantity: 1,
      stock: product.stock,
    });
    toast({ title: 'Added to cart', description: product.name, variant: 'success' });
  };

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group block rounded-2xl bg-white border border-ink/10 overflow-hidden transition-shadow hover:shadow-soft"
    >
      <div className="relative aspect-square bg-beige-light overflow-hidden">
        <Image
          src={assetUrl(primaryImage?.url)}
          alt={primaryImage?.altText || product.name}
          fill
          sizes="(max-width: 768px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.isNewArrival && <Badge variant="rose">New</Badge>}
          {discount && <Badge variant="default">{discount}% Off</Badge>}
          {outOfStock && <Badge variant="danger">Out of Stock</Badge>}
        </div>
        <button
          onClick={handleQuickAdd}
          disabled={outOfStock}
          aria-label={`Add ${product.name} to cart`}
          className="absolute bottom-3 right-3 h-10 w-10 rounded-full bg-white shadow-soft flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-0"
        >
          <ShoppingBag className="h-4 w-4 text-ink" />
        </button>
      </div>
      <div className="p-4">
        <p className="text-xs text-rose-600 uppercase tracking-wide mb-1">{product.category?.name}</p>
        <h3 className="font-display text-base text-ink line-clamp-2 mb-1.5">{product.name}</h3>
        <div className="flex items-center gap-2">
          <span className="font-semibold text-ink">{formatPrice(price)}</span>
          {compareAt && compareAt > price && (
            <span className="text-sm text-ink-muted line-through">{formatPrice(compareAt)}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
