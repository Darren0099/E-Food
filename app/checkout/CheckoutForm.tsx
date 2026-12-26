"use client";
import { useState } from "react";

type Item={id:string;quantity:number};
export default function CheckoutForm({items}:{items:Item[]}) {
  const [name,setName]=useState(""); const [phone,setPhone]=useState(""); const [address,setAddress]=useState(""); const [notes,setNotes]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
  async function submit(e:React.FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const response=await fetch("/api/orders",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({items,customerName:name,customerPhone:phone,deliveryAddress:address,notes})});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error||"Pesanan gagal dibuat.");
      window.location.href="/account?created="+encodeURIComponent(data.order.order_number);
    } catch(err) { setError(err instanceof Error?err.message:"Terjadi kesalahan."); setBusy(false); }
  }
  return <form className="auth-form" onSubmit={submit}><label>Nama penerima<input required value={name} onChange={e=>setName(e.target.value)} placeholder="Nama lengkap"/></label><label>Nomor WhatsApp<input required value={phone} onChange={e=>setPhone(e.target.value)} placeholder="08xxxxxxxxxx"/></label><label>Alamat pengiriman<textarea required value={address} onChange={e=>setAddress(e.target.value)} rows={3} placeholder="Alamat lengkap, kecamatan, kota"/></label><label>Catatan pesanan (opsional)<textarea value={notes} onChange={e=>setNotes(e.target.value)} rows={2} placeholder="Catatan tambahan"/></label>{error&&<p className="auth-error">{error}</p>}<button className="primary" disabled={busy}>{busy?"Menyimpan pesanan…":"Buat pesanan"}</button></form>;
}