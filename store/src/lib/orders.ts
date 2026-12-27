import { supabase } from './supabase';
import { CartLine } from '../context/CartContext';
import { priceFor } from '../data/products';
import { formatPrice } from '../format';

export type Address = { line1: string; line2: string; city: string; state: string; pincode: string };
export type PlacedOrder = { orderNo: number; subtotal: number; shippingFee: number; total: number };

// The app sends only ids, sizes and quantities. The database works out every price, so
// the totals that come back are the real ones.
export async function placeOrder(input: {
  name: string; phone: string; email: string; address: Address; notes: string; lines: CartLine[];
}): Promise<PlacedOrder> {
  if (!supabase) throw new Error('The store is not connected to its database yet.');
  const { data, error } = await supabase.rpc('place_order', {
    p_name: input.name.trim(),
    p_phone: input.phone.trim(),
    p_email: input.email.trim() || null,
    p_address: {
      line1: input.address.line1.trim(),
      line2: input.address.line2.trim(),
      city: input.address.city.trim(),
      state: input.address.state.trim(),
      pincode: input.address.pincode.trim(),
    },
    p_notes: input.notes.trim() || null,
    p_payment_method: 'whatsapp',
    p_items: input.lines.map((l) => ({ product_id: l.product.id, weight: l.weight, qty: l.qty })),
  });
  if (error) throw new Error(error.message);
  const row: any = Array.isArray(data) ? data[0] : data;
  if (!row) throw new Error('No order number came back. Please try again.');
  return {
    orderNo: Number(row.order_no),
    subtotal: Number(row.subtotal),
    shippingFee: Number(row.shipping_fee),
    total: Number(row.total),
  };
}

// A number that was never set (or is still the placeholder) must not receive real orders.
export const BUSINESS_WHATSAPP_NUMBER = '919154462626';
export function whatsappReady(number: string) {
  const digits = number.replace(/\D/g, '');
  return digits.length >= 8 && digits.length <= 15;
}

export function whatsappUrl(text: string): string;
export function whatsappUrl(number: string, text: string): string;
export function whatsappUrl(numberOrText: string, maybeText?: string) {
  const number = maybeText === undefined ? BUSINESS_WHATSAPP_NUMBER : numberOrText;
  const text = maybeText === undefined ? numberOrText : maybeText;
  return `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
}

export function orderMessage(opts: {
  orderNo?: number; name?: string; phone?: string; email?: string; address?: Address; notes?: string; lines: CartLine[];
  subtotal: number; shippingFee?: number; total: number; paymentMethod?: string;
}) {
  const parts: string[] = [opts.orderNo ? `New order #${opts.orderNo}` : 'New order'];
  if (opts.name) parts.push(`Name: ${opts.name}`);
  if (opts.phone) parts.push(`Phone: ${opts.phone}`);
  if (opts.email) parts.push(`Email: ${opts.email}`);
  if (opts.address) {
    const a = opts.address;
    parts.push(`Address: ${[a.line1, a.line2, a.city, a.state].filter(Boolean).join(', ')} - ${a.pincode}`);
  }
  if (opts.notes) parts.push(`Notes: ${opts.notes}`);
  if (opts.paymentMethod) parts.push(`Payment method: ${opts.paymentMethod}`);
  parts.push('', 'Items:');
  for (const l of opts.lines) {
    parts.push(`${l.qty} x ${l.product.name} (${l.weight}) = ${formatPrice(priceFor(l.product, l.weight) * l.qty)}`);
  }
  parts.push('', `Subtotal: ${formatPrice(opts.subtotal)}`);
  if (opts.shippingFee !== undefined) parts.push(`Shipping: ${opts.shippingFee === 0 ? 'Free' : formatPrice(opts.shippingFee)}`);
  parts.push(`Total: ${formatPrice(opts.total)}`);
  return parts.join('\n');
}
