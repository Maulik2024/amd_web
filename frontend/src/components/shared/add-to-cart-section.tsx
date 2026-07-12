'use client';

import { Minus, Plus, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useCartStore } from '@/store/cart-store';
import { toast } from '@/store/toast-store';
import type { Product } from '@/types';

export function AddToCartSection({ product }: { product: Product }) {
  const [qty, setQty] = useState(1);
  const addItem = useCartStore((s) => s.addItem);
  const primaryImage = product.images?.find((i) => i.isPrimary) ?? product.images?.[0];
  const outOfStock = product.stock <= 0;

  const handleAdd = () => {
    addItem({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      sku: product.sku,
      price: Number(product.price),
      image: primaryImage?.url ?? null,
      quantity: qty,
      stock: product.stock,
    });
    toast({ title: 'Added to cart', description: `${qty} x ${product.name}`, variant: 'success' });
  };

  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
      <div className="flex items-center border border-ink/15 rounded-full h-12 w-fit">
        <button
          onClick={() => setQty((q) => Math.max(1, q - 1))}
          className="h-full w-11 flex items-center justify-center text-ink-muted hover:text-ink disabled:opacity-30"
          disabled={qty <= 1}
          aria-label="Decrease quantity"
        >
          <Minus className="h-4 w-4" />
        </button>
        <span className="w-10 text-center font-medium">{qty}</span>
        <button
          onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
          className="h-full w-11 flex items-center justify-center text-ink-muted hover:text-ink disabled:opacity-30"
          disabled={qty >= product.stock}
          aria-label="Increase quantity"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
      <Button
        onClick={handleAdd}
        disabled={outOfStock}
        variant="primary"
        size="lg"
        className="flex-1"
      >
        <ShoppingBag className="h-4 w-4" />
        {outOfStock ? 'Out of Stock' : 'Add to Cart'}
      </Button>
    </div>
  );
}
