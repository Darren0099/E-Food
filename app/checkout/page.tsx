import Link from "next/link";
import { db } from "@/lib/db";
import CheckoutForm from "./CheckoutForm";

export default async function CheckoutPage({searchParams}:{searchParams:Promise<{items?:string}>}) {
  const params=await searchParams;
  let items:{id:string;quantity:number}[]=[];
  try { const parsed=JSON.parse(params.items??"[]"); if(Array.isArray(parsed)) items=parsed.filter(x=>typeof x.id==="string"&&Number.isInteger(x.quantity)&&x.quantity>0&&x.quantity<=50).slice(0,30); } catch {}
  const ids=items.map(x=>x.id);
  const products=ids.length?await db`SELECT id,name,price_idr FROM public.products WHERE id=ANY(${ids}) AND active=true`:[];
  const total=products.reduce((sum:(number),p:{id:string;price_idr:number})=>sum+Number(p.price_idr)*(items.find(x=>x.id===p.id)?.quantity??0),0);
  return <main className="auth-shell"><section className="auth-card checkout-card"><Link href="/" className="auth-brand">Dapur Ummi Kyana</Link><p className="kicker">CHECKOUT</p><h1>Lengkapi pesanan.</h1>{!items.length||products.length!==new Set(ids).size?<p className="auth-error">Keranjang kosong atau menu tidak tersedia. <Link href="/">Kembali ke menu</Link></p>:<><div className="checkout-summary">{products.map((p:{id:string;name:string;price_idr:number})=><div key={p.id}><span>{p.name} × {items.find(x=>x.id===p.id)?.quantity}</span><strong>Rp {(Number(p.price_idr)*(items.find(x=>x.id===p.id)?.quantity??0)).toLocaleString("id-ID")}</strong></div>)}<div className="checkout-total"><span>Total sementara</span><strong>Rp {total.toLocaleString("id-ID")}</strong></div><p>Harga dan ongkos kirim akan dikonfirmasi pengelola sebelum pembayaran.</p></div><CheckoutForm items={items}/></>}<Link className="auth-back" href="/">← Kembali ke menu</Link></section></main>;
}