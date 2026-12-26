import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import CheckoutForm from "./CheckoutForm";

export default async function CheckoutPage({searchParams}:{searchParams:Promise<{items?:string}>}) {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in?next=/checkout");
  const params=await searchParams;
  let items:{id:string;quantity:number}[]=[];
  try { const parsed=JSON.parse(params.items??"[]"); if(Array.isArray(parsed)) items=parsed.filter(x=>typeof x.id==="string"&&Number.isInteger(x.quantity)&&x.quantity>0&&x.quantity<=50).slice(0,30); } catch {}
  const ids=items.map(x=>x.id);
  const [products, profiles] = await Promise.all([
    ids.length?db`SELECT id,name,price_idr FROM public.products WHERE id=ANY(${ids}) AND active=true`:Promise.resolve([]),
    db`SELECT phone,address FROM public.customer_profiles WHERE user_id=${user.id} LIMIT 1`
  ]);
  const total=products.reduce((sum:number,p:Record<string, any>)=>sum+Number(p.price_idr)*(items.find(x=>x.id===p.id)?.quantity??0),0);
  const profile=profiles[0]??{};
  return <main className="auth-shell"><section className="auth-card checkout-card"><Link href="/" className="auth-brand">Dapur Ummi Kyana</Link><p className="kicker">CHECKOUT</p><h1>Lengkapi pesanan.</h1>{!items.length||products.length!==new Set(ids).size?<p className="auth-error">Keranjang kosong atau menu tidak tersedia. <Link href="/">Kembali ke menu</Link></p>:<><div className="checkout-summary">{products.map((p:Record<string, any>)=><div key={p.id}><span>{p.name} × {items.find(x=>x.id===p.id)?.quantity}</span><strong>Rp {(Number(p.price_idr)*(items.find(x=>x.id===p.id)?.quantity??0)).toLocaleString("id-ID")}</strong></div>)}<div className="checkout-total"><span>Total sementara</span><strong>Rp {total.toLocaleString("id-ID")}</strong></div><p>Harga dan ongkos kirim akan dikonfirmasi pengelola sebelum pembayaran.</p></div><CheckoutForm items={items} customerName={user.name??""} phone={profile.phone??""} address={profile.address??""}/></>}<Link className="auth-back" href="/">← Kembali ke menu</Link></section></main>;
}