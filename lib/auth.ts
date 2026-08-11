import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import crypto from "crypto";

export const COOKIE_NAME = "pad_admin_auth";

function expectedToken(): string {
  const pass = process.env.ADMIN_PASSWORD || "";
  return crypto.createHash("sha256").update(pass).digest("hex");
}

export function checkPassword(password: string): boolean {
  const configured = process.env.ADMIN_PASSWORD;
  if (!configured) return false;
  return password === configured;
}

export function getAuthCookieValue(): string {
  return expectedToken();
}

export function isAuthenticated(): boolean {
  const token = cookies().get(COOKIE_NAME)?.value;
  if (!token) return false;
  return token === expectedToken();
}

// Llamar al inicio de cada página protegida del panel admin.
// Si no hay sesión válida, redirige al login.
export function requireAuth(): void {
  if (!isAuthenticated()) {
    redirect("/admin/login");
  }
}
