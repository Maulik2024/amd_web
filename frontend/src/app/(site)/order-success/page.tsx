'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import { Suspense } from 'react';
import { Button } from '@/components/ui/button';

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get('orderNumber');

  return (
    <div className="container-px py-24 text-center max-w-lg mx-auto">
      <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 mb-6">
        <CheckCircle2 className="h-8 w-8 text-emerald-600" />
      </div>
      <h1 className="font-display text-3xl text-ink mb-3">Order Placed Successfully!</h1>
      {orderNumber && (
        <p className="text-ink-light mb-2">
          Your order number is <span className="font-semibold text-ink">{orderNumber}</span>
        </p>
      )}
      <p className="text-ink-muted mb-8">
        We&apos;ve opened WhatsApp with your order details. If it didn&apos;t open automatically, please
        check your browser&apos;s pop-up settings — your order has already been saved on our end regardless.
      </p>
      <Button asChild variant="primary" size="lg">
        <Link href="/products">Continue Shopping</Link>
      </Button>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<div className="container-px py-24" />}>
      <OrderSuccessContent />
    </Suspense>
  );
}
