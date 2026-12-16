import "server-only"
import { createHash, randomBytes, randomInt, timingSafeEqual } from "node:crypto"
import { cookies, headers } from "next/headers"
import { getSupabase } from "@/lib/supabase/server"
import { logError } from "./alert"
import { sendEmail } from "./email"

export const SESSION_COOKIE = "io_session"
/** Readable by the page: tells the app to wait for the account to load */
export const HINT_COOKIE = "io_auth"
const SESSION_DAYS = 30
const CODE_MINUTES = 10
const MAX_ATTEMPTS = 5
const MAX_CODES_PER_EMAIL_HOUR = 5
const MAX_CODES_PER_IP_HOUR = 20

export type Purpose = "signin" | "work_email"
export type Account = { id: string; email: string }

function pepper(): string {
  const base = process.env.AUTH_SECRET || process.env.SUPABASE_SECRET_KEY || ""
  return createHash("sha256").update(`invonly:${base}`).digest("hex")
}
const hash = (value: string) => createHash("sha256").update(`${pepper()}:${value}`).digest("hex")

async function clientIp(): Promise<string | null> {
  const h = await headers()
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || null
}

const emailText: Record<Purpose, { subject: string; heading: string; line: string }> = {
  signin: {
    subject: "Your InvOnly sign-in code",
    heading: "Your sign-in code",
    line: "Enter this code to continue. It expires in 10 minutes. If you didn’t ask for it, you can ignore this email.",
  },
  work_email: {
    subject: "Confirm your work email for InvOnly",
    heading: "Confirm this is your work email",
    line: "Enter this code on InvOnly to verify where you work. Recruiters only ever see the company domain, never this address.",
  },
}

/**
 * Create and email a 6-digit code. `payload` rides along (e.g. sign-up
 * details) and comes back when the code is confirmed.
 */
export async function issueCode(
  email: string,
  purpose: Purpose,
  payload: Record<string, unknown> = {}
): Promise<{ ok: true } | { ok: false; error: string }> {
  const db = getSupabase()
  if (!db) return { ok: false, error: "Sign-in isn’t available right now." }
  const address = email.trim().toLowerCase()
  const ip = await clientIp()
  const hourAgo = new Date(Date.now() - 3_600_000).toISOString()

  const [byEmail, byIp] = await Promise.all([
    db.from("auth_codes").select("id", { count: "exact", head: true }).eq("email", address).gte("created_at", hourAgo),
    ip
      ? db.from("auth_codes").select("id", { count: "exact", head: true }).eq("ip", ip).gte("created_at", hourAgo)
      : Promise.resolve({ count: 0, error: null }),
  ])
  if (byEmail.error || byIp.error) return { ok: false, error: "Something went wrong. Please try again." }
  if ((byEmail.count ?? 0) >= MAX_CODES_PER_EMAIL_HOUR || (byIp.count ?? 0) >= MAX_CODES_PER_IP_HOUR) {
    return { ok: false, error: "Too many codes requested. Please wait a few minutes and try again." }
  }

  const code = String(randomInt(0, 1_000_000)).padStart(6, "0")
  const { error } = await db.from("auth_codes").insert({
    email: address,
    purpose,
    code_hash: hash(`${address}:${purpose}:${code}`),
    payload,
    ip,
    expires_at: new Date(Date.now() + CODE_MINUTES * 60_000).toISOString(),
  })
  if (error) {
    logError("sign-in codes", `Couldn’t store a code: ${error.message}`)
    return { ok: false, error: "Something went wrong. Please try again." }
  }

  const t = emailText[purpose]
  const sent = await sendEmail(address, t.subject, { heading: t.heading, lines: [t.line], code })
  if (!sent.ok) {
    logError("email", `A ${purpose} code email failed: ${sent.error}`)
    return { ok: false, error: "We couldn’t send the email. Check the address, or try again shortly." }
  }
  return { ok: true }
}

/** Check a code; on success it can’t be used again. Returns the payload it was issued with. */
export async function confirmCode(
  email: string,
  purpose: Purpose,
  code: string
): Promise<{ ok: true; payload: Record<string, unknown> } | { ok: false; error: string }> {
  const db = getSupabase()
  if (!db) return { ok: false, error: "Sign-in isn’t available right now." }
  const address = email.trim().toLowerCase()
  const { data, error } = await db
    .from("auth_codes")
    .select("id, code_hash, payload, attempts, expires_at")
    .eq("email", address)
    .eq("purpose", purpose)
    .is("consumed_at", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) return { ok: false, error: "Something went wrong. Please try again." }
  if (!data || new Date(data.expires_at).getTime() < Date.now()) {
    return { ok: false, error: "That code has expired. Ask for a new one." }
  }
  if (data.attempts >= MAX_ATTEMPTS) return { ok: false, error: "Too many tries. Ask for a new code." }

  // Count this try before checking it, in one step: the update only lands if
  // no other try got there first, so parallel guesses can't skip the limit.
  const claimed = await db
    .from("auth_codes")
    .update({ attempts: data.attempts + 1 })
    .eq("id", data.id)
    .eq("attempts", data.attempts)
    .is("consumed_at", null)
    .select("id")
  if (claimed.error || !claimed.data?.length) return { ok: false, error: "Please wait a moment and try again." }

  const expected = Buffer.from(data.code_hash, "hex")
  const given = Buffer.from(hash(`${address}:${purpose}:${code.trim()}`), "hex")
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) {
    return {
      ok: false,
      error:
        data.attempts + 1 >= MAX_ATTEMPTS
          ? "Too many tries. Ask for a new code."
          : "That code doesn’t match. Check the latest email and try again.",
    }
  }
  // Use it up; if two correct tries race, only one wins
  const used = await db
    .from("auth_codes")
    .update({ consumed_at: new Date().toISOString() })
    .eq("id", data.id)
    .is("consumed_at", null)
    .select("id")
  if (used.error || !used.data?.length) return { ok: false, error: "That code has already been used. Ask for a new one." }
  return { ok: true, payload: (data.payload ?? {}) as Record<string, unknown> }
}

/** Find or create the account for an email address */
export async function accountFor(email: string): Promise<Account | null> {
  const db = getSupabase()
  if (!db) return null
  const address = email.trim().toLowerCase()
  const { data, error } = await db
    .from("accounts")
    .upsert({ email: address, last_login_at: new Date().toISOString() }, { onConflict: "email" })
    .select("id, email")
    .single()
  if (error) {
    console.error(`[auth] account: ${error.message}`)
    return null
  }
  return data
}

export async function startSession(account: Account) {
  const db = getSupabase()
  if (!db) return
  const token = randomBytes(32).toString("base64url")
  const expires = new Date(Date.now() + SESSION_DAYS * 86_400_000)
  const { error } = await db
    .from("sessions")
    .insert({ token_hash: hash(token), account_id: account.id, expires_at: expires.toISOString() })
  if (error) throw new Error(error.message)
  const jar = await cookies()
  const secure = process.env.NODE_ENV === "production" && !process.env.INSECURE_COOKIES
  jar.set(SESSION_COOKIE, token, { httpOnly: true, secure, sameSite: "lax", path: "/", expires })
  jar.set(HINT_COOKIE, "1", { httpOnly: false, secure, sameSite: "lax", path: "/", expires })
}

/** The signed-in account, or null */
export async function currentAccount(): Promise<Account | null> {
  const db = getSupabase()
  if (!db) return null
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  if (!token) return null
  const { data } = await db
    .from("sessions")
    .select("expires_at, accounts ( id, email )")
    .eq("token_hash", hash(token))
    .maybeSingle()
  if (!data || new Date(data.expires_at).getTime() < Date.now()) return null
  const account = data.accounts as unknown as Account | null
  return account ?? null
}

export async function endSession() {
  const jar = await cookies()
  const token = jar.get(SESSION_COOKIE)?.value
  const db = getSupabase()
  if (token && db) await db.from("sessions").delete().eq("token_hash", hash(token))
  jar.delete(SESSION_COOKIE)
  jar.delete(HINT_COOKIE)
}
