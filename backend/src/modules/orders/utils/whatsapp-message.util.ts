import { Order, OrderItem } from '@prisma/client';

type OrderWithItems = Order & { items: OrderItem[] };

function formatCurrency(value: number | string): string {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  return `Rs. ${num.toFixed(2)}`;
}

export function buildWhatsAppMessage(order: OrderWithItems): string {
  const lines: string[] = [];

  lines.push(`*NEW ORDER RECEIVED*`);
  lines.push(`Order No: *${order.orderNumber}*`);
  lines.push('');

  if (order.businessName) {
    lines.push(`Business Name: ${order.businessName}`);
  }
  lines.push(`Customer Name: ${order.customerName}`);
  lines.push(`Mobile: ${order.mobileNumber}`);
  if (order.gstNumber) {
    lines.push(`GST No: ${order.gstNumber}`);
  }
  const addressLine = [
    order.address,
    [order.city, order.state].filter(Boolean).join(', '),
    order.pincode,
  ]
    .filter(Boolean)
    .join(', ');
  if (addressLine) {
    lines.push(`Address: ${addressLine}`);
  }
  lines.push('');
  lines.push('*Order Items:*');

  order.items.forEach((item, index) => {
    lines.push(
      `${index + 1}. ${item.productName} (SKU: ${item.sku}) x ${item.quantity} = ${formatCurrency(item.total.toString())}`,
    );
  });

  lines.push('');
  lines.push(`*Grand Total: ${formatCurrency(order.grandTotal.toString())}*`);

  if (order.notes) {
    lines.push('');
    lines.push(`Notes: ${order.notes}`);
  }

  return lines.join('\n');
}

export function buildWhatsAppUrl(phoneNumber: string, message: string): string {
  const sanitizedNumber = phoneNumber.replace(/[^0-9]/g, '');
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${sanitizedNumber}?text=${encodedMessage}`;
}
