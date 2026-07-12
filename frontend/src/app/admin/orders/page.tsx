'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Pagination } from '@/components/shared/pagination';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { adminFetch } from '@/lib/admin-api';
import { formatDateTime, formatPrice } from '@/lib/format';
import type { Order, OrderStatus, PaginationMeta } from '@/types';

const STATUSES: OrderStatus[] = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

const STATUS_VARIANT: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'rose'> = {
  PENDING: 'warning',
  CONFIRMED: 'rose',
  PROCESSING: 'rose',
  SHIPPED: 'default',
  DELIVERED: 'success',
  CANCELLED: 'danger',
};

export default function AdminOrdersPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const page = searchParams.get('page') || '1';
  const search = searchParams.get('search') || '';
  const status = searchParams.get('status') || '';

  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders', page, search, status],
    queryFn: () =>
      adminFetch<{ data: Order[]; meta: PaginationMeta }>('/orders', {
        params: { page, limit: 15, search, status: status || undefined },
      }),
  });

  const updateParams = (updates: Record<string, string | undefined>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (value) params.set(key, value);
      else params.delete(key);
    });
    params.delete('page');
    router.push(`/admin/orders?${params.toString()}`);
  };

  return (
    <div>
      <h1 className="font-display text-3xl text-ink mb-8">Orders</h1>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <Input
          placeholder="Search by order #, name, mobile..."
          defaultValue={search}
          onKeyDown={(e) => e.key === 'Enter' && updateParams({ search: (e.target as HTMLInputElement).value })}
          className="max-w-sm"
        />
        <Select value={status || 'ALL'} onValueChange={(v) => updateParams({ status: v === 'ALL' ? undefined : v })}>
          <SelectTrigger className="w-48"><SelectValue placeholder="All statuses" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Statuses</SelectItem>
            {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="bg-white rounded-2xl border border-ink/10 overflow-hidden overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-beige-light text-ink-muted text-xs uppercase tracking-wide">
            <tr>
              <th className="text-left p-4">Order #</th>
              <th className="text-left p-4">Customer</th>
              <th className="text-left p-4">Items</th>
              <th className="text-left p-4">Total</th>
              <th className="text-left p-4">Status</th>
              <th className="text-left p-4">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/5">
            {isLoading ? (
              <tr><td colSpan={6} className="p-6 text-center text-ink-muted">Loading...</td></tr>
            ) : data?.data.length === 0 ? (
              <tr><td colSpan={6} className="p-6 text-center text-ink-muted">No orders found.</td></tr>
            ) : (
              data?.data.map((order) => (
                <tr key={order.id} className="hover:bg-beige-light/50 cursor-pointer" onClick={() => router.push(`/admin/orders/${order.id}`)}>
                  <td className="p-4 font-medium text-ink"><Link href={`/admin/orders/${order.id}`}>{order.orderNumber}</Link></td>
                  <td className="p-4 text-ink-light">
                    <p>{order.customerName}</p>
                    <p className="text-xs text-ink-muted">{order.mobileNumber}</p>
                  </td>
                  <td className="p-4 text-ink-light">{order.items.length} item(s)</td>
                  <td className="p-4 font-medium text-ink">{formatPrice(order.grandTotal)}</td>
                  <td className="p-4"><Badge variant={STATUS_VARIANT[order.status]}>{order.status}</Badge></td>
                  <td className="p-4 text-ink-muted text-xs">{formatDateTime(order.createdAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {data?.meta && <Pagination meta={data.meta} basePath="/admin/orders" />}
    </div>
  );
}
