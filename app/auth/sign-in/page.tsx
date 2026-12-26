"use client";
import { useActionState } from "react";
import Link from "next/link";
import { signInAction } from "./actions";

export default function SignInPage() {
  const [state, action, pending] = useActionState(signInAction, null);
  return <main className="auth-shell"><section className="auth-card"><a href="/" className="auth-brand">Dapur Ummi Kyana</a><p className="kicker">SELAMAT DATANG KEMBALI</p><h1>Masuk ke akunmu.</h1><p className="auth-muted">Lanjutkan pesanan dan lihat status pembayaran.</p><form action={action} className="auth-form"><label>Email<input name="email" type="email" required autoComplete="email" placeholder="nama@email.com"/></label><label>Kata sandi<input name="password" type="password" required autoComplete="current-password" placeholder="Kata sandi"/></label>{state?.error&&<p className="auth-error" role="alert">{state.error}</p>}<button className="primary" disabled={pending}>{pending?"Memproses…":"Masuk"}</button></form><p className="auth-foot">Belum punya akun? <Link href="/auth/sign-up">Daftar</Link></p><Link className="auth-back" href="/">← Kembali ke beranda</Link></section></main>;
}