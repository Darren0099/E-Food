"use server";
import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";

export async function signUpAction(_prev: { error: string } | null, formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (name.length < 2 || !email.includes("@") || password.length < 10) {
    return { error: "Nama, email valid, dan kata sandi minimal 10 karakter wajib diisi." };
  }
  const { error } = await auth.signUp.email({ name, email, password });
  if (error) return { error: error.message || "Registrasi gagal. Coba lagi." };
  redirect("/account");
}