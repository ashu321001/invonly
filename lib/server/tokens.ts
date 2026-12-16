import "server-only"
import { createHmac, timingSafeEqual } from "node:crypto"
import { siteUrl } from "./env"

/** A signed token so unsubscribe links work without signing in, and can't be forged */
function sign(value: string) {
  const key = process.env.AUTH_SECRET || process.env.SUPABASE_SECRET_KEY || ""
  return createHmac("sha256", `invonly-unsub:${key}`).update(value).digest("base64url").slice(0, 32)
}

export function unsubscribeUrl(leadId: string) {
  return `${siteUrl()}/unsubscribe?id=${leadId}&t=${sign(leadId)}`
}

export function validUnsubscribe(leadId: string, token: string) {
  const want = Buffer.from(sign(leadId))
  const got = Buffer.from(String(token))
  return want.length === got.length && timingSafeEqual(want, got)
}
