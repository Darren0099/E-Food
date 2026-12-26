"use client";
import { useActionState } from "react";
import Link from "next/link";
import { signUpAction } from "./actions";

export default function SignUpPage() {
  const [state, action, pending] = useActionState(signUpAction, null);
  return <main className="auth-shell"><section className="auth-card"><a href="/" className="auth-brand">Dapur Ummi Kyana</a><p className="kicker">BUAT AKUN</p><h1>Mulai pesan dengan mudah.</h1><p className="auth-muted">Buat akun pelanggan untuk menyimpan pesanan dan memantau pembayaran.</p><form action={action} className="auth-form"><label>Nama lengkap<input name="name" required minLength={2} autoComplete="name" placeholder="Nama Anda"/></label><label>Email<input name="email" type="email" required autoComplete="email" placeholder="nama@email.com"/></label><label>Kata sandi<input name="password" type="password" required minLength={10} autoComplete="new-password" placeholder="Minimal 10 karakter"/></label>{state?.error&&<p className="auth-error" role="alert">{state.error}</p>}<button className="primary" disabled={pending}>{pending?"Membuat akun…":"Daftar sekarang"}</button></form><p className="auth-foot">Sudah punya akun? <Link href="/auth/sign-in">Masuk</Link></p><Link className="auth-back" href="/">← Kembali ke beranda</Link></section></main>;
}