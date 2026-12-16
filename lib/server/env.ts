import "server-only"
import { getSupabase } from "@/lib/supabase/server"

/**
 * What the server can do with the keys it has:
 * - "demo": no database; nothing is saved (local dev, tests)
 * - "leads": database but no email; sign-ups are saved without sign-in
 * - "live": database and email; real sign-in, admin decisions
 */
export type Mode = "demo" | "leads" | "live"

export function mode(): Mode {
  if (!getSupabase()) return "demo"
  return process.env.RESEND_API_KEY ? "live" : "leads"
}

export const aiEnabled = () => Boolean(process.env.ANTHROPIC_API_KEY)

export function adminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
}

export const isAdminEmail = (email: string) => adminEmails().includes(email.toLowerCase())

/** Public address of the site, for links in emails */
export function siteUrl(): string {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, "")
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  return "http://localhost:3000"
}
