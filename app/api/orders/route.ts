import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

type CartItem = { id: string; quantity: number };

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
  const body = await request.json().catch(() => null);
  const items = body?.items as CartItem[] | undefined;
  const customerName = String(body?.customerName ?? user.name).trim();
  const customerPhone = String(body?.customerPhone ?? "").trim();
  const deliveryAddress = String(body?.deliveryAddress ?? "").trim();
  const notes = String(body?.notes ?? "").trim();
  if (!Array.isArray(items) || items.length < 1 || items.length > 30 || !customerName || !customerPhone || !deliveryAddress) {
    return NextResponse.json({ error: "Data pesanan belum lengkap." }, { status: 400 });
  }
  const normalized = new Map<string, number>();
  for (const item of items) {
    if (!item || typeof item.id !== "string" || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 50) {
      return NextResponse.json({ error: "Item pesanan tidak valid." }, { status: 400 });
    }
    normalized.set(item.id, (normalized.get(item.id) ?? 0) + item.quantity);
  }
  const ids = [...normalized.keys()];
  const products = await db`SELECT id, name, price_idr FROM public.products WHERE id = ANY(${ids}) AND active = true`;
  if (products.length !== ids.length) return NextResponse.json({ error: "Ada menu yang sudah tidak tersedia." }, { status: 400 });
  const lines = products.map((p: {id:string;name:string;price_idr:number}) => ({ id:p.id, name:p.name, price:Number(p.price_idr), quantity:normalized.get(p.id)! }));
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const orderNumber = `EF-${Date.now().toString(36).toUpperCase()}`;
  const payload = JSON.stringify(lines);
  const rows = await db`
    WITH new_order AS (
      INSERT INTO public.orders (order_number, customer_id, customer_name, customer_email, customer_phone, delivery_address, notes, subtotal_idr, total_idr)
      VALUES (${orderNumber}, ${user.id}, ${customerName}, ${user.email}, ${customerPhone}, ${deliveryAddress}, ${notes || null}, ${subtotal}, ${subtotal})
      RETURNING id, order_number, total_idr
    ), new_items AS (
      INSERT INTO public.order_items (order_id, product_id, product_name, unit_price_idr, quantity, line_total_idr)
      SELECT o.id, x.id, x.name, x.price, x.quantity, x.price * x.quantity
      FROM new_order o
      CROSS JOIN LATERAL jsonb_to_recordset(${payload}::jsonb) AS x(id text, name text, price integer, quantity integer)
      RETURNING id
    )
    SELECT o.id, o.order_number, o.total_idr, (SELECT count(*)::int FROM new_items) AS item_count FROM new_order o
  `;
  return NextResponse.json({ order: rows[0] }, { status: 201 });
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const rows = await db`
    SELECT o.*, COALESCE(json_agg(json_build_object('name',i.product_name,'quantity',i.quantity,'price',i.unit_price_idr,'lineTotal',i.line_total_idr)) FILTER (WHERE i.id IS NOT NULL), '[]') AS items
    FROM public.orders o LEFT JOIN public.order_items i ON i.order_id=o.id
    WHERE o.customer_id=${user.id}
    GROUP BY o.id ORDER BY o.created_at DESC LIMIT 50
  `;
  return NextResponse.json({ orders: rows });
}