'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { AlertTriangle, IndianRupee, Package, ShoppingCart, Timer } from 'lucide-react';
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { adminFetch } from '@/lib/admin-api';
import { formatDate, formatPrice } from '@/lib/format';
import type { DashboardStats, Order } from '@/types';

const STATUS_VARIANT: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'rose'> = {
  PENDING: 'warning',
  CONFIRMED: 'rose',
  PROCESSING: 'rose',
  SHIPPED: 'default',
  DELIVERED: 'success',
  CANCELLED: 'danger',
};

export default function AdminDashboardPage() {
  const { data: stats } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => adminFetch<{ data: DashboardStats }>('/orders/stats').then((r) => r.data),
  });

  const { data: chartData } = useQuery({
    queryKey: ['admin-orders-by-day'],
    queryFn: () =>
      adminFetch<{ data: { date: string; orders: number; revenue: number }[] }>(
        '/orders/analytics/by-day',
        { params: { days: 14 } },
      ).then((r) => r.data),
  });

  const cards = [
    { label: 'Total Products', value: stats?.totalProducts ?? '-', icon: Package, href: '/admin/products' },
    { label: 'Total Orders', value: stats?.totalOrders ?? '-', icon: ShoppingCart, href: '/admin/orders' },
    { label: "Today's Orders", value: stats?.todayOrders ?? '-', icon: Timer, href: '/admin/orders' },
    { label: 'Pending Orders', value: stats?.pendingOrders ?? '-', icon: AlertTriangle, href: '/admin/orders?status=PENDING' },
    { label: 'Low Stock Items', value: stats?.lowStockCount ?? '-', icon: AlertTriangle, href: '/admin/products?lowStock=true' },
    { label: 'Total Revenue', value: stats ? formatPrice(stats.totalRevenue) : '-', icon: IndianRupee, href: '/admin/orders' },
  ];

  return (
    <div>
      <h1 className="font-display text-3xl text-ink mb-8">Dashboard</h1>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-10">
        {cards.map((card) => (
          <Link key={card.label} href={card.href}>
            <Card className="hover:shadow-soft transition-shadow">
              <CardContent className="p-5">
                <card.icon className="h-5 w-5 text-rose-500 mb-3" />
                <p className="text-2xl font-semibold text-ink">{card.value}</p>
                <p className="text-xs text-ink-muted mt-1">{card.label}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-6">
        <Card>
          <CardContent className="p-6">
            <h2 className="font-display text-lg text-ink mb-4">Orders — Last 14 Days</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData || []}>
                  <XAxis
                    dataKey="date"
                    tickFormatter={(d) => formatDate(d).slice(0, 6)}
                    fontSize={11}
                    stroke="#7A6F63"
                  />
                  <YAxis fontSize={11} stroke="#7A6F63" allowDecimals={false} />
                  <Tooltip labelFormatter={(d) => formatDate(d)} />
                  <Line type="monotone" dataKey="orders" stroke="#B76E79" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h2 className="font-display text-lg text-ink mb-4">Recent Orders</h2>
            <div className="space-y-4">
              {stats?.recentOrders?.length ? (
                stats.recentOrders.map((order: Order) => (
                  <Link
                    key={order.id}
                    href={`/admin/orders/${order.id}`}
                    className="flex items-center justify-between text-sm border-b border-ink/5 pb-3 last:border-0"
                  >
                    <div>
                      <p className="font-medium text-ink">{order.orderNumber}</p>
                      <p className="text-xs text-ink-muted">{order.customerName}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-ink">{formatPrice(order.grandTotal)}</p>
                      <Badge variant={STATUS_VARIANT[order.status]} className="mt-1">
                        {order.status}
                      </Badge>
                    </div>
                  </Link>
                ))
              ) : (
                <p className="text-sm text-ink-muted">No orders yet.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
