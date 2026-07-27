'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ApiError, apiFetch, assetUrl } from '@/lib/api';
import { checkoutSchema, type CheckoutFormValues } from '@/lib/checkout-schema';
import { loadCheckoutDetails, saveCheckoutDetails } from '@/lib/checkout-storage';
import { formatPrice } from '@/lib/format';
import { useCartStore } from '@/store/cart-store';
import { toast } from '@/store/toast-store';

export default function CheckoutPage() {
  const [mounted, setMounted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { items, totalPrice, clearCart } = useCartStore();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<CheckoutFormValues>({ resolver: zodResolver(checkoutSchema) });

  const businessName = watch('businessName');
  const customerName = watch('customerName');
  const mobileNumber = watch('mobileNumber');
  const gstNumber = watch('gstNumber');

  useEffect(() => {
    setMounted(true);
    reset(loadCheckoutDetails());
  }, [reset]);

  useEffect(() => {
    if (mounted && items.length === 0) {
      router.replace('/cart');
    }
  }, [mounted, items.length, router]);

  useEffect(() => {
    if (!mounted) return;
    saveCheckoutDetails({ businessName, customerName, mobileNumber, gstNumber });
  }, [mounted, businessName, customerName, mobileNumber, gstNumber]);

  const onSubmit = async (values: CheckoutFormValues) => {
    setSubmitting(true);
    try {
      saveCheckoutDetails({
        businessName: values.businessName,
        customerName: values.customerName,
        mobileNumber: values.mobileNumber,
        gstNumber: values.gstNumber,
      });

      const res = await apiFetch<{
        data: { order: { orderNumber: string }; whatsappUrl: string };
      }>('/orders', {
        method: 'POST',
        body: JSON.stringify({
          ...values,
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        }),
      });

      const { order, whatsappUrl } = res.data;
      clearCart();
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
      router.push(`/order-success?orderNumber=${order.orderNumber}`);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Something went wrong. Please try again.';
      toast({ title: 'Could not place order', description: String(message), variant: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  if (!mounted || items.length === 0) return <div className="container-px py-24" />;

  return (
    <div className="container-px py-12">
      <h1 className="font-display text-3xl md:text-4xl text-ink mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-10">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <Label htmlFor="businessName">Business Name *</Label>
              <Input id="businessName" {...register('businessName')} />
              {errors.businessName && <p className="text-xs text-red-600 mt-1">{errors.businessName.message}</p>}
            </div>
            <div>
              <Label htmlFor="customerName">Contact Person Name *</Label>
              <Input id="customerName" {...register('customerName')} />
              {errors.customerName && <p className="text-xs text-red-600 mt-1">{errors.customerName.message}</p>}
            </div>
            <div>
              <Label htmlFor="mobileNumber">Mobile Number *</Label>
              <Input id="mobileNumber" type="tel" {...register('mobileNumber')} />
              {errors.mobileNumber && <p className="text-xs text-red-600 mt-1">{errors.mobileNumber.message}</p>}
            </div>
            <div>
              <Label htmlFor="gstNumber">GST Number (Optional)</Label>
              <Input id="gstNumber" {...register('gstNumber')} />
            </div>
          </div>

          <div>
            <Label htmlFor="address">Address</Label>
            <Textarea id="address" {...register('address')} />
            {errors.address && <p className="text-xs text-red-600 mt-1">{errors.address.message}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <Label htmlFor="city">City</Label>
              <Input id="city" {...register('city')} />
              {errors.city && <p className="text-xs text-red-600 mt-1">{errors.city.message}</p>}
            </div>
            <div>
              <Label htmlFor="state">State</Label>
              <Input id="state" {...register('state')} />
              {errors.state && <p className="text-xs text-red-600 mt-1">{errors.state.message}</p>}
            </div>
            <div>
              <Label htmlFor="pincode">Pincode</Label>
              <Input id="pincode" {...register('pincode')} />
              {errors.pincode && <p className="text-xs text-red-600 mt-1">{errors.pincode.message}</p>}
            </div>
          </div>

          <div>
            <Label htmlFor="notes">Order Notes (Optional)</Label>
            <Textarea id="notes" {...register('notes')} placeholder="Any special instructions..." />
          </div>

          <Button type="submit" variant="primary" size="lg" className="w-full" disabled={submitting}>
            {submitting ? 'Placing Order...' : 'Place Order'}
          </Button>
        </form>

        <div className="h-fit rounded-2xl border border-ink/10 p-6 bg-white">
          <h2 className="font-display text-xl text-ink mb-5">Order Summary</h2>
          <div className="space-y-3 mb-5 max-h-72 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.productId} className="flex gap-3">
                <div className="relative h-14 w-14 shrink-0 rounded-lg overflow-hidden bg-beige-light">
                  <Image src={assetUrl(item.image)} alt={item.name} fill className="object-cover" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-ink line-clamp-1">{item.name}</p>
                  <p className="text-xs text-ink-muted">
                    Qty {item.quantity} × {formatPrice(item.price)}
                  </p>
                </div>
                <p className="text-sm font-medium text-ink shrink-0">
                  {formatPrice(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>
          <div className="flex justify-between border-t border-ink/10 pt-4 text-base font-semibold">
            <span>Grand Total</span>
            <span>{formatPrice(totalPrice())}</span>
          </div>
          <p className="text-xs text-ink-muted mt-4">
            By placing this order, your details will be sent to us via WhatsApp for confirmation.
          </p>
          <Link href="/cart" className="text-xs text-rose-600 mt-3 inline-block hover:underline">
            &larr; Back to cart
          </Link>
        </div>
      </div>
    </div>
  );
}
