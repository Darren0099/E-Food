"use server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { redirect } from "next/navigation";

async function review(orderId:string,status:"approved"|"rejected") {
  const admin=await requireAdmin();
  if(admin.error) throw new Error("Akses admin diperlukan.");
  if(!orderId) throw new Error("Pesanan tidak valid.");
  await db`
    WITH reviewed AS (
      UPDATE public.payment_confirmations
      SET status=${status}, reviewed_by=${admin.user!.id}, reviewed_at=now()
      WHERE id=(SELECT id FROM public.payment_confirmations WHERE order_id=${orderId} AND status='waiting' ORDER BY created_at DESC LIMIT 1)
      RETURNING order_id
    )
    UPDATE public.orders
    SET payment_status=${status === "approved" ? "paid" : "rejected"},
        order_status=${status === "approved" ? "confirmed" : "pending"}, updated_at=now()
    WHERE id=${orderId} AND EXISTS (SELECT 1 FROM reviewed)
  `;
  redirect("/admin");
}
export async function approvePaymentAction(formData:FormData) { await review(String(formData.get("orderId")??""),"approved"); }
export async function rejectPaymentAction(formData:FormData) { await review(String(formData.get("orderId")??""),"rejected"); }
