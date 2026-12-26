"use client";
import { useState } from "react";

type Item={id:string;quantity:number};
export default function CheckoutForm({items,customerName,phone,address}:{items:Item[];customerName:string;phone:string;address:string}) {
  const [name,setName]=useState(customerName); const [phoneValue,setPhone]=useState(phone); const [addressValue,setAddress]=useState(address); const [notes,setNotes]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
  function useAnotherAddress(){setAddress("");}
  async function submit(e:React.FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const response=await fetch("/api/orders",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({items,customerName:name,customerPhone:phoneValue,deliveryAddress:addressValue,notes})});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error||"Pesanan gagal dibuat.");
      window.location.href="/account?created="+encodeURIComponent(data.order.order_number);
    } catch(err) { setError(err instanceof Error?err.message:"Terjadi kesalahan."); setBusy(false); }
  }
  return <form className="auth-form" onSubmit={submit}><div className="profile-prefill-note">Data penerima otomatis diambil dari profil akun. Ubah bila pesanan dikirim ke lokasi lain.</div><label>Nama penerima<input required minLength={2} value={name} onChange={e=>setName(e.target.value)} placeholder="Nama lengkap"/></label><label>Nomor WhatsApp<input required minLength={8} type="tel" value={phoneValue} onChange={e=>setPhone(e.target.value)} placeholder="08xxxxxxxxxx"/></label><label>Alamat pengiriman<textarea required minLength={8} value={addressValue} onChange={e=>setAddress(e.target.value)} rows={3} placeholder="Alamat lengkap, kecamatan, kota"/></label>{address&&<button type="button" className="text-action" onClick={useAnotherAddress}>Hapus alamat tersimpan dan isi alamat lain</button>}<label>Catatan pesanan (opsional)<textarea value={notes} onChange={e=>setNotes(e.target.value)} rows={2} placeholder="Catatan tambahan"/></label>{error&&<p className="auth-error">{error}</p>}<button className="primary" disabled={busy}>{busy?"Menyimpan pesanan…":"Buat pesanan"}</button></form>;
}