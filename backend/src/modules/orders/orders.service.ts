import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { OrderStatus, Prisma } from '@prisma/client';
import { buildPaginationMeta } from '../../common/dto/pagination-query.dto';
import { PrismaService } from '../../prisma/prisma.service';
import { SettingsService } from '../settings/settings.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { QueryOrderDto } from './dto/query-order.dto';
import { generateOrderNumber } from './utils/order-number.util';
import { buildWhatsAppMessage, buildWhatsAppUrl } from './utils/whatsapp-message.util';

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly settingsService: SettingsService,
  ) {}

  async create(dto: CreateOrderDto) {
    // Fetch products and validate stock/availability up front
    const productIds = dto.items.map((item) => item.productId);
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    if (products.length !== productIds.length) {
      throw new BadRequestException('One or more products in your cart are no longer available');
    }

    const productMap = new Map(products.map((p): [string, (typeof products)[number]] => [p.id, p]));

    for (const item of dto.items) {
      const product = productMap.get(item.productId)!;
      if (!product.isActive) {
        throw new BadRequestException(`"${product.name}" is currently unavailable`);
      }
      if (product.stock < item.quantity) {
        throw new BadRequestException(
          `Only ${product.stock} unit(s) of "${product.name}" are available in stock`,
        );
      }
    }

    const orderNumber = await generateOrderNumber(this.prisma);

    const orderItemsData = dto.items.map((item) => {
      const product = productMap.get(item.productId)!;
      const price = Number(product.price);
      const total = price * item.quantity;
      return {
        productId: product.id,
        productName: product.name,
        sku: product.sku,
        quantity: item.quantity,
        price,
        total,
      };
    });

    const grandTotal = orderItemsData.reduce((sum, item) => sum + item.total, 0);

    // Everything below must succeed or fail together: order, order items, and stock reduction
    const order = await this.prisma.$transaction(async (tx) => {
      const createdOrder = await tx.order.create({
        data: {
          orderNumber,
          businessName: dto.businessName,
          customerName: dto.customerName,
          mobileNumber: dto.mobileNumber,
          gstNumber: dto.gstNumber,
          address: dto.address ?? '',
          city: dto.city ?? '',
          state: dto.state ?? '',
          pincode: dto.pincode ?? '',
          notes: dto.notes,
          grandTotal,
          status: OrderStatus.PENDING,
          items: { create: orderItemsData },
        },
        include: { items: true },
      });

      for (const item of dto.items) {
        const updated = await tx.product.updateMany({
          where: { id: item.productId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });
        if (updated.count === 0) {
          // Another order consumed the stock in between validation and commit
          throw new BadRequestException(
            'Stock changed while placing your order. Please review your cart and try again.',
          );
        }
      }

      return createdOrder;
    });

    const settings = await this.settingsService.getSettingsInternal();
    const message = buildWhatsAppMessage(order);
    const whatsappUrl = buildWhatsAppUrl(settings.whatsappNumber, message);

    // Order is already saved successfully at this point regardless of WhatsApp outcome
    await this.prisma.order.update({ where: { id: order.id }, data: { whatsappSent: true } });

    return {
      order,
      whatsappUrl,
    };
  }

  async findAllAdmin(query: QueryOrderDto) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 20;

    const where: Prisma.OrderWhereInput = {
      ...(query.status && { status: query.status }),
      ...(query.search && {
        OR: [
          { orderNumber: { contains: query.search, mode: 'insensitive' } },
          { customerName: { contains: query.search, mode: 'insensitive' } },
          { mobileNumber: { contains: query.search, mode: 'insensitive' } },
          { businessName: { contains: query.search, mode: 'insensitive' } },
        ],
      }),
      ...((query.fromDate || query.toDate) && {
        createdAt: {
          ...(query.fromDate && { gte: new Date(query.fromDate) }),
          ...(query.toDate && { lte: new Date(query.toDate + 'T23:59:59') }),
        },
      }),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.order.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { items: true },
      }),
      this.prisma.order.count({ where }),
    ]);

    return { data: items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findOne(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: { items: { include: { product: { select: { id: true, slug: true } } } } },
    });
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async updateStatus(id: string, status: OrderStatus) {
    await this.findOne(id);
    return this.prisma.order.update({ where: { id }, data: { status } });
  }

  async getStats() {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const [totalOrders, todayOrders, pendingOrders, totalProducts, lowStockCount, recentOrders] =
      await this.prisma.$transaction([
        this.prisma.order.count(),
        this.prisma.order.count({ where: { createdAt: { gte: startOfDay } } }),
        this.prisma.order.count({ where: { status: OrderStatus.PENDING } }),
        this.prisma.product.count({ where: { isActive: true } }),
        this.prisma.$queryRaw<
          { count: bigint }[]
        >`SELECT COUNT(*)::bigint as count FROM products WHERE "isActive" = true AND stock <= "lowStockAlert"`,
        this.prisma.order.findMany({ take: 5, orderBy: { createdAt: 'desc' }, include: { items: true } }),
      ]);

    const revenueResult = await this.prisma.order.aggregate({
      _sum: { grandTotal: true },
      where: { status: { not: OrderStatus.CANCELLED } },
    });

    return {
      totalOrders,
      todayOrders,
      pendingOrders,
      totalProducts,
      lowStockCount: Number(lowStockCount[0]?.count ?? 0),
      totalRevenue: revenueResult._sum.grandTotal ?? 0,
      recentOrders,
    };
  }

  async getOrdersByDay(days = 14) {
    const since = new Date();
    since.setDate(since.getDate() - days);
    since.setHours(0, 0, 0, 0);

    const orders = await this.prisma.order.findMany({
      where: { createdAt: { gte: since } },
      select: { createdAt: true, grandTotal: true },
    });

    const grouped = new Map<string, { date: string; orders: number; revenue: number }>();
    for (let i = 0; i < days; i++) {
      const d = new Date(since);
      d.setDate(d.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      grouped.set(key, { date: key, orders: 0, revenue: 0 });
    }

    for (const order of orders) {
      const key = order.createdAt.toISOString().slice(0, 10);
      const entry = grouped.get(key);
      if (entry) {
        entry.orders += 1;
        entry.revenue += Number(order.grandTotal);
      }
    }

    return Array.from(grouped.values());
  }
}
