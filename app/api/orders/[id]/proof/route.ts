import { NextRequest, NextResponse } from "next/server";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

const s3 = new S3Client({ forcePathStyle: true, region: process.env.AWS_REGION, endpoint: process.env.AWS_ENDPOINT_URL_S3 });
const bucket = process.env.EFOOD_STORAGE_BUCKET!;

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const form = await request.formData();
  const file = form.get("proof");
  const senderName = String(form.get("senderName") ?? "").trim();
  const amount = Number(form.get("amount"));
  const reference = String(form.get("reference") ?? "").trim();
  if (!(file instanceof File) || !["image/jpeg","image/png","image/webp","application/pdf"].includes(file.type) || file.size > 5*1024*1024 || !senderName || !Number.isFinite(amount) || amount <= 0) {
    return NextResponse.json({ error: "Bukti harus JPG, PNG, WebP, atau PDF maksimal 5 MB; nama pengirim dan nominal wajib diisi." }, { status: 400 });
  }
  const orders = await db`SELECT id,total_idr FROM public.orders WHERE id=${id} AND customer_id=${user.id} AND payment_status IN ('unpaid','rejected') LIMIT 1`;
  if (!orders.length) return NextResponse.json({ error: "Pesanan tidak ditemukan atau sudah dikonfirmasi." }, { status: 404 });
  if (Math.round(amount) !== Number(orders[0].total_idr)) return NextResponse.json({ error: "Nominal transfer harus sama dengan total pesanan." }, { status: 400 });
  const key = `payment-proofs/${user.id}/${id}/${crypto.randomUUID()}`;
  await s3.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: Buffer.from(await file.arrayBuffer()), ContentType: file.type }));
  await db`INSERT INTO public.payment_confirmations (order_id,customer_id,transfer_amount_idr,sender_name,transfer_reference,proof_url) VALUES (${id},${user.id},${Math.round(amount)},${senderName},${reference || null},${key})`;
  await db`UPDATE public.orders SET payment_status='waiting_confirmation', updated_at=now() WHERE id=${id}`;
  return NextResponse.json({ success: true });
}