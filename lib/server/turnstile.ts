import "server-only"
import { createHmac, timingSafeEqual } from "node:crypto"
import { cookies, headers } from "next/headers"

/**
 * Cloudflare Turnstile bot check for the forms that send emails (apply,
 * sign-in, recruiter sign-up). Off until TURNSTILE_SECRET_KEY is set.
 *
 * A passed check leaves a short-lived signed cookie, so "resend code" and a
 * second attempt don't need a fresh challenge.
 */
const PASS_COOKIE = "io_human"
const PASS_MINUTES = 30

export const turnstileEnabled = () => Boolean(process.env.TURNSTILE_SECRET_KEY)

function sign(value: string) {
  const key = process.env.AUTH_SECRET || process.env.SUPABASE_SECRET_KEY || "invonly"
  return createHmac("sha256", `turnstile:${key}`).update(value).digest("base64url")
}

async function hasPass(): Promise<boolean> {
  const raw = (await cookies()).get(PASS_COOKIE)?.value
  if (!raw) return false
  const [until, mac] = raw.split(".")
  if (!until || !mac || Number(until) < Date.now()) return false
  const want = Buffer.from(sign(until))
  const got = Buffer.from(mac)
  return want.length === got.length && timingSafeEqual(want, got)
}

async function givePass() {
  const until = String(Date.now() + PASS_MINUTES * 60_000)
  ;(await cookies()).set(PASS_COOKIE, `${until}.${sign(until)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: PASS_MINUTES * 60,
  })
}

/** True when the visitor passed the bot check (or the check is off). */
export async function checkHuman(token: string | undefined): Promise<boolean> {
  if (!turnstileEnabled()) return true
  if (await hasPass()) return true
  if (!token || token.length > 2048) return false
  const h = await headers()
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || ""
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY!, response: token, ...(ip ? { remoteip: ip } : {}) }),
      signal: AbortSignal.timeout(8000),
    })
    const data = (await res.json()) as { success?: boolean }
    if (!data.success) return false
    await givePass()
    return true
  } catch {
    // Cloudflare unreachable: don't lock real people out; rate limits still apply
    return true
  }
}

export const HUMAN_CHECK_FAILED = "Please complete the quick check that you’re not a bot, then try again."
