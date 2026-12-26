"use server";
import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";

export async function signUpAction(_prev: { error: string } | null, formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const phone = String(formData.get("phone") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (name.length < 2 || !email.includes("@") || phone.length < 8 || address.length < 8 || password.length < 10) {
    return { error: "Lengkapi nama, email, nomor WhatsApp, alamat, dan kata sandi minimal 10 karakter." };
  }
  const { data, error } = await auth.signUp.email({ name, email, password });
  if (error || !data?.user?.id) return { error: error?.message || "Registrasi gagal. Coba lagi." };
  await db`INSERT INTO public.customer_profiles (user_id, phone, address) VALUES (${data.user.id}, ${phone}, ${address}) ON CONFLICT (user_id) DO UPDATE SET phone=EXCLUDED.phone, address=EXCLUDED.address, updated_at=now()`;
  redirect("/account");
}