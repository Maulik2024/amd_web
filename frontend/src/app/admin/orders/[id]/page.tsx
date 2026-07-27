'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { adminFetch } from '@/lib/admin-api';
import { formatDateTime, formatPrice } from '@/lib/format';
import { toast } from '@/store/toast-store';
import type { Order, OrderStatus } from '@/types';

const STATUSES: OrderStatus[] = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

const STATUS_VARIANT: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'rose'> = {
  PENDING: 'warning',
  CONFIRMED: 'rose',
  PROCESSING: 'rose',
  SHIPPED: 'default',
  DELIVERED: 'success',
  CANCELLED: 'danger',
};

export default function AdminOrderDetailPage() {
  const params = useParams<{ id: string }>();
  const queryClient = useQueryClient();

  const { data: order, isLoading } = useQuery({
    queryKey: ['admin-order', params.id],
    queryFn: () => adminFetch<{ data: Order }>(`/orders/${params.id}`).then((r) => r.data),
  });

  const handleStatusChange = async (status: string) => {
    try {
      await adminFetch(`/orders/${params.id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
      toast({ title: 'Order status updated', variant: 'success' });
      queryClient.invalidateQueries({ queryKey: ['admin-order', params.id] });
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
    } catch (err: any) {
      toast({ title: 'Could not update status', description: err.message, variant: 'error' });
    }
  };

  if (isLoading) return <p className="text-ink-muted">Loading...</p>;
  if (!order) return <p className="text-ink-muted">Order not found.</p>;

  return (
    <div className="max-w-3xl">
      <Link href="/admin/orders" className="flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink mb-6">
        <ArrowLeft className="h-4 w-4" /> Back to Orders
      </Link>

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl text-ink">{order.orderNumber}</h1>
          <p className="text-sm text-ink-muted mt-1">{formatDateTime(order.createdAt)}</p>
        </div>
        <Select value={order.status} onValueChange={handleStatusChange}>
          <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
          <SelectContent>
            {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardContent className="p-6">
            <h2 className="font-display text-lg text-ink mb-4">Customer Details</h2>
            <dl className="space-y-2 text-sm">
              {order.businessName && (
                <div className="flex justify-between"><dt className="text-ink-muted">Business</dt><dd className="text-ink">{order.businessName}</dd></div>
              )}
              <div className="flex justify-between"><dt className="text-ink-muted">Contact</dt><dd className="text-ink">{order.customerName}</dd></div>
              <div className="flex justify-between"><dt className="text-ink-muted">Mobile</dt><dd className="text-ink">{order.mobileNumber}</dd></div>
              {order.gstNumber && (
                <div className="flex justify-between"><dt className="text-ink-muted">GST No.</dt><dd className="text-ink">{order.gstNumber}</dd></div>
              )}
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h2 className="font-display text-lg text-ink mb-4">Shipping Address</h2>
            {order.address || order.city || order.state || order.pincode ? (
              <p className="text-sm text-ink-light leading-relaxed">
                {order.address && (
                  <>
                    {order.address}
                    <br />
                  </>
                )}
                {[order.city, order.state].filter(Boolean).join(', ')}
                {order.pincode ? ` - ${order.pincode}` : ''}
              </p>
            ) : (
              <p className="text-sm text-ink-muted">No address provided</p>
            )}
            {order.notes && (
              <>
                <p className="text-xs text-ink-muted mt-4 mb-1">Notes</p>
                <p className="text-sm text-ink-light">{order.notes}</p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-6">
          <h2 className="font-display text-lg text-ink mb-4">Order Items</h2>
          <div className="divide-y divide-ink/5">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between py-3 text-sm">
                <div>
                  <p className="text-ink font-medium">{item.productName}</p>
                  <p className="text-xs text-ink-muted">SKU: {item.sku} &middot; Qty: {item.quantity}</p>
                </div>
                <p className="text-ink font-medium">{formatPrice(item.total)}</p>
              </div>
            ))}
          </div>
          <div className="flex justify-between pt-4 mt-2 border-t border-ink/10 text-base font-semibold">
            <span>Grand Total</span>
            <span>{formatPrice(order.grandTotal)}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
