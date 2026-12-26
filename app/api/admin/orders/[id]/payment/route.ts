import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (admin.error) return NextResponse.json({ error: admin.error }, { status: admin.error === "UNAUTHORIZED" ? 401 : 403 });
  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const status = body?.status;
  const note = String(body?.note ?? "").trim();
  if (!["approved","rejected"].includes(status)) return NextResponse.json({ error: "Status tidak valid." }, { status: 400 });
  const result = await db`
    WITH reviewed AS (
      UPDATE public.payment_confirmations SET status=${status}, admin_note=${note || null}, reviewed_by=${admin.user!.id}, reviewed_at=now()
      WHERE id=(SELECT id FROM public.payment_confirmations WHERE order_id=${id} AND status='waiting' ORDER BY created_at DESC LIMIT 1)
      RETURNING order_id
    )
    UPDATE public.orders SET payment_status=${status === "approved" ? "paid" : "rejected"}, order_status=${status === "approved" ? "confirmed" : "pending"}, updated_at=now()
    WHERE id=${id} AND EXISTS (SELECT 1 FROM reviewed) RETURNING id, order_number, payment_status
  `;
  if (!result.length) return NextResponse.json({ error: "Konfirmasi pembayaran menunggu tidak ditemukan." }, { status: 404 });
  return NextResponse.json({ order: result[0] });
}