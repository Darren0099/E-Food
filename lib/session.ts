import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";

export async function getCurrentUser() {
  const { data } = await auth.getSession();
  return data?.user ?? null;
}

export async function getCurrentUserRole(userId: string) {
  const rows = await db`SELECT role FROM neon_auth."user" WHERE id = ${userId} LIMIT 1`;
  return (rows[0]?.role as string | null) ?? "user";
}

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) return { user: null, role: null, error: "UNAUTHORIZED" as const };
  const role = await getCurrentUserRole(user.id);
  if (role !== "admin") return { user, role, error: "FORBIDDEN" as const };
  return { user, role, error: null };
}