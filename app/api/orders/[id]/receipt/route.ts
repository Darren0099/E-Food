import { NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { db } from "@/lib/db";
import { getCurrentUser, getCurrentUserRole } from "@/lib/session";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const rows = await db`
    SELECT o.*, COALESCE(json_agg(json_build_object('name',i.product_name,'quantity',i.quantity,'price',i.unit_price_idr,'lineTotal',i.line_total_idr)) FILTER (WHERE i.id IS NOT NULL), '[]') AS items
    FROM public.orders o LEFT JOIN public.order_items i ON i.order_id=o.id
    WHERE o.id=${id} AND o.payment_status='paid' GROUP BY o.id LIMIT 1
  `;
  if (!rows.length) return NextResponse.json({ error: "Kuitansi tersedia setelah pembayaran disetujui." }, { status: 404 });
  const isOwner = rows[0].customer_id === user.id;
  const role = await getCurrentUserRole(user.id);
  if (!isOwner && role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const order = rows[0];
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595, 842]);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  page.drawText("DAPUR UMMI KYANA", { x:48,y:780,size:20,font:bold,color:rgb(.18,.27,.18) });
  page.drawText("KUITANSI PEMBAYARAN", { x:48,y:744,size:12,font:bold });
  page.drawText(`Nomor: ${order.order_number}`, { x:48,y:710,size:10,font:regular });
  page.drawText(`Tanggal: ${new Date(order.created_at).toLocaleDateString("id-ID")}`, { x:48,y:692,size:10,font:regular });
  page.drawText(`Pelanggan: ${order.customer_name}`, { x:48,y:660,size:10,font:regular });
  page.drawText(`Alamat: ${order.delivery_address}`, { x:48,y:642,size:10,font:regular,maxWidth:490 });
  let y=590;
  page.drawText("Menu", { x:48,y,size:10,font:bold });
  page.drawText("Qty", { x:360,y,size:10,font:bold });
  page.drawText("Jumlah", { x:430,y,size:10,font:bold });
  y-=22;
  for (const item of order.items as Array<{name:string;quantity:number;lineTotal:number}>) {
    page.drawText(String(item.name).slice(0,48), { x:48,y,size:10,font:regular });
    page.drawText(String(item.quantity), { x:360,y,size:10,font:regular });
    page.drawText(new Intl.NumberFormat("id-ID").format(item.lineTotal), { x:430,y,size:10,font:regular });
    y-=20;
  }
  y-=12;
  page.drawText(`TOTAL DIBAYAR: Rp ${new Intl.NumberFormat("id-ID").format(order.total_idr)}`, { x:48,y,size:13,font:bold,color:rgb(.18,.27,.18) });
  page.drawText("Status pembayaran: LUNAS", { x:48,y:y-28,size:10,font:bold });
  page.drawText("Terima kasih telah memesan di Dapur Ummi Kyana.", { x:48,y:y-62,size:10,font:regular });
  const bytes = await pdf.save();
  return new NextResponse(Buffer.from(bytes), { headers: { "Content-Type":"application/pdf", "Content-Disposition":`attachment; filename="kuitansi-${order.order_number}.pdf"`, "Cache-Control":"private, no-store" } });
}