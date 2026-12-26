"use server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { redirect } from "next/navigation";

export async function signOutAction() {
  const { auth } = await import("@/lib/auth/server");
  await auth.signOut();
  redirect("/");
}

export async function saveProfileAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in");
  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim();
  if (name.length < 2 || phone.length < 8 || address.length < 8) redirect("/account?profileError=1");
  await db`UPDATE neon_auth."user" SET name=${name}, updated_at=now() WHERE id=${user.id}`;
  await db`INSERT INTO public.customer_profiles (user_id, phone, address) VALUES (${user.id}, ${phone}, ${address}) ON CONFLICT (user_id) DO UPDATE SET phone=EXCLUDED.phone, address=EXCLUDED.address, updated_at=now()`;
  redirect("/account?profileSaved=1");
}