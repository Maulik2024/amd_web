'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { assetUrl } from '@/lib/api';
import { formatPrice } from '@/lib/format';
import { useCartStore } from '@/store/cart-store';

export default function CartPage() {
  const [mounted, setMounted] = useState(false);
  const { items, increment, decrement, removeItem, clearCart, totalPrice } = useCartStore();
  const router = useRouter();

  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="container-px py-24" />;

  if (items.length === 0) {
    return (
      <div className="container-px py-24 text-center">
        <ShoppingBag className="h-14 w-14 text-ink-muted mx-auto mb-5" />
        <h1 className="font-display text-2xl text-ink mb-2">Your cart is empty</h1>
        <p className="text-ink-muted mb-8">Looks like you haven&apos;t added anything yet.</p>
        <Button asChild variant="primary" size="lg">
          <Link href="/products">Continue Shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container-px py-12">
      <h1 className="font-display text-3xl md:text-4xl text-ink mb-8">Your Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-10">
        <div className="divide-y divide-ink/10 border-t border-b border-ink/10">
          {items.map((item) => (
            <div key={item.productId} className="flex gap-4 py-5">
              <div className="relative h-24 w-24 shrink-0 rounded-xl overflow-hidden bg-beige-light">
                <Image src={assetUrl(item.image)} alt={item.name} fill className="object-cover" />
              </div>
              <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <Link href={`/products/${item.slug}`} className="font-display text-ink hover:text-rose-600">
                    {item.name}
                  </Link>
                  <p className="text-xs text-ink-muted mt-1">SKU: {item.sku}</p>
                  <p className="text-sm font-medium text-ink mt-1">{formatPrice(item.price)}</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center border border-ink/15 rounded-full h-10">
                    <button
                      onClick={() => decrement(item.productId)}
                      className="h-full w-9 flex items-center justify-center text-ink-muted hover:text-ink"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                    <button
                      onClick={() => increment(item.productId)}
                      disabled={item.quantity >= item.stock}
                      className="h-full w-9 flex items-center justify-center text-ink-muted hover:text-ink disabled:opacity-30"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="w-20 text-right font-semibold text-ink">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                  <button
                    onClick={() => removeItem(item.productId)}
                    className="text-ink-muted hover:text-red-600"
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="h-fit rounded-2xl border border-ink/10 p-6 bg-white">
          <h2 className="font-display text-xl text-ink mb-5">Order Summary</h2>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-ink-muted">Subtotal</span>
            <span className="text-ink font-medium">{formatPrice(totalPrice())}</span>
          </div>
          <p className="text-xs text-ink-muted mb-5">Final pricing confirmed by our team via WhatsApp.</p>
          <Button variant="primary" size="lg" className="w-full mb-3" onClick={() => router.push('/checkout')}>
            Proceed to Checkout
          </Button>
          <Button variant="ghost" size="sm" className="w-full text-ink-muted" onClick={clearCart}>
            Clear Cart
          </Button>
        </div>
      </div>
    </div>
  );
}
