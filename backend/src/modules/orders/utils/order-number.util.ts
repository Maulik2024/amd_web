import { PrismaService } from '../../../prisma/prisma.service';

function todayPrefix(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `ORD-${yyyy}${mm}${dd}`;
}

export async function generateOrderNumber(prisma: PrismaService): Promise<string> {
  const prefix = todayPrefix();
  const countToday = await prisma.order.count({
    where: { orderNumber: { startsWith: prefix } },
  });
  let sequence = countToday + 1;
  let candidate = `${prefix}-${String(sequence).padStart(4, '0')}`;

  // Guard against rare race conditions producing a duplicate order number
  while (await prisma.order.findUnique({ where: { orderNumber: candidate } })) {
    sequence += 1;
    candidate = `${prefix}-${String(sequence).padStart(4, '0')}`;
  }
  return candidate;
}
