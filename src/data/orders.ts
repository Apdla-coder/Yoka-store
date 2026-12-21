/* The order write. One request for the order, one for its line items, both with
   the id generated here so nothing has to be read back (orders are insertable
   and unreadable by design). Every failure is swallowed: the confirmation screen
   is a demo screen, and a customer must never see an error from the backend. */

import type { OrderDraft } from '../checkout';
import { writePay } from './pay';

const URL = 'https://pzzurpnmcreiulrokqih.supabase.co';
const KEY = 'sb_publishable_MeGwp37lV-gqvDCgRbz8pA_99RYl2x0';

const post = (path: string, body: unknown) =>
    fetch(`${URL}/rest/v1/${path}?apikey=${encodeURIComponent(KEY)}`, {
        method: 'POST',
        headers: {
            apikey: KEY,
            'Content-Type': 'application/json',
            Prefer: 'return=minimal',
        },
        body: JSON.stringify(body),
    });

export type PlacedOrder = { id: string; saved: boolean };

export async function placeOrder(draft: OrderDraft, names: Record<string, string>): Promise<PlacedOrder> {
    const id = crypto.randomUUID();
    try {
        const order = await post('orders', {
            id,
            customer_name: draft.customer.name.trim(),
            phone: draft.customer.phone.trim(),
            address: draft.customer.address.trim(),
            city: draft.customer.governorate,
            notes: writePay({
                method: draft.payment_method,
                status: draft.payment_method === 'cod' ? 'cod' : 'pending',
                ref: draft.payment_ref,
                note: draft.customer.notes,
            }),
            subtotal: draft.subtotal,
            shipping: draft.shipping,
            total: draft.total,
        });
        if (!order.ok) return { id, saved: false };
        const items = await post(
            'order_items',
            draft.items.map((i) => ({
                order_id: id,
                product_id: i.product_id,
                name: names[i.product_id] ?? i.product_id,
                price: i.unit_price,
                qty: i.qty,
                variant: i.variant,
            })),
        );
        return { id, saved: items.ok };
    } catch {
        return { id, saved: false };
    }
}
