"use client";
import { useState } from "react";
export default function PaymentProofForm({orderId,total}:{orderId:string;total:number}) {
 const [busy,setBusy]=useState(false),[message,setMessage]=useState("");
 async function submit(e:React.FormEvent<HTMLFormElement>) {
  e.preventDefault();setBusy(true);setMessage("");
  try { const form=new FormData(e.currentTarget);form.set("amount",String(total));const r=await fetch(`/api/orders/${orderId}/proof`,{method:"POST",body:form});const d=await r.json();if(!r.ok)throw new Error(d.error||"Gagal mengirim bukti.");setMessage("Bukti transfer terkirim. Menunggu verifikasi admin."); }
  catch(e){setMessage(e instanceof Error?e.message:"Terjadi kesalahan.");}
  finally{setBusy(false);}
 }
 return <form className="proof-form" onSubmit={submit}><label>Nama pengirim rekening<input name="senderName" required placeholder="Nama sesuai rekening"/></label><label>Nominal transfer<input type="text" readOnly value={"Rp "+total.toLocaleString("id-ID")}/></label><label>Nomor referensi (opsional)<input name="reference" placeholder="Nomor transaksi"/></label><label>Bukti transfer<input name="proof" type="file" required accept="image/jpeg,image/png,image/webp,application/pdf"/></label><button className="primary" disabled={busy}>{busy?"Mengunggah…":"Kirim bukti transfer"}</button>{message&&<p className="proof-message" role="status">{message}</p>}</form>;
}