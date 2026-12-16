"use server"

import { z } from "zod"
import { getSupabase } from "@/lib/supabase/server"
import { isAdminEmail, mode, siteUrl } from "@/lib/server/env"
import { currentAccount } from "@/lib/server/auth"
import { sendBatch, sendEmail } from "@/lib/server/email"
import { unsubscribeUrl, validUnsubscribe } from "@/lib/server/tokens"

type Fail = { ok: false; error: string }
const fail = (error: string): Fail => ({ ok: false, error })

async function requireAdmin() {
  if (mode() !== "live") return null
  const account = await currentAccount()
  return account && isAdminEmail(account.email) ? account : null
}

const audiences = ["all", "in_progress", "to_review", "accepted", "waitlist", "not_now"] as const
export type Audience = (typeof audiences)[number]

/** The candidates in an audience; opted-out people only when `includeOptedOut` (for exports) */
async function select(audience: Audience, columns: string, includeOptedOut: boolean) {
  let q = getSupabase()!.from("candidate_leads").select(columns).order("created_at", { ascending: true }).limit(5000)
  if (!includeOptedOut) q = q.eq("email_opt_out", false)
  if (audience === "in_progress") q = q.is("submitted_at", null)
  else if (audience === "to_review") q = q.not("submitted_at", "is", null).is("decision", null)
  else if (audience !== "all") q = q.eq("decision", audience)
  return q
}

export async function adminAudienceCount(audience: Audience): Promise<{ ok: true; count: number } | Fail> {
  if (!(await requireAdmin())) return fail("Admins only.")
  if (!audiences.includes(audience)) return fail("Unknown group.")
  let q = getSupabase()!.from("candidate_leads").select("id", { count: "exact", head: true }).eq("email_opt_out", false)
  if (audience === "in_progress") q = q.is("submitted_at", null)
  else if (audience === "to_review") q = q.not("submitted_at", "is", null).is("decision", null)
  else if (audience !== "all") q = q.eq("decision", audience)
  const { count, error } = await q
  if (error) return fail(error.message)
  return { ok: true, count: count ?? 0 }
}

const csvCell = (v: unknown) => {
  const s = v === null || v === undefined ? "" : String(v)
  // Quote everything; a leading = + - @ would run as a formula in spreadsheets
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s
  return `"${safe.replace(/"/g, '""')}"`
}

export async function adminExportCandidates(audience: Audience): Promise<{ ok: true; csv: string; count: number } | Fail> {
  if (!(await requireAdmin())) return fail("Admins only.")
  if (!audiences.includes(audience)) return fail("Unknown group.")
  const cols =
    "name, email, phone, status, last_step, discipline, experience, location, path, invite_code, created_at, submitted_at, verified_at, decision, decided_at, member_no, email_opt_out"
  const { data, error } = await select(audience, cols, true)
  if (error) return fail(error.message)
  const rows = (data ?? []) as unknown as Record<string, unknown>[]
  const head = cols.split(", ")
  const csv = [head.map(csvCell).join(","), ...rows.map((r) => head.map((h) => csvCell(r[h])).join(","))].join("\r\n")
  return { ok: true, csv, count: rows.length }
}

const updateSchema = z.object({
  audience: z.enum(audiences),
  subject: z.string().trim().min(3, "Add a subject.").max(120),
  body: z.string().trim().min(10, "Write the message.").max(4000),
  test: z.boolean(),
})

/** Turn the message into paragraphs, with {first_name} filled in */
function paragraphs(body: string, firstName: string) {
  return body
    .replace(/\{first_name\}/g, firstName)
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s*\n\s*/g, " ").trim())
    .filter(Boolean)
}

export async function adminSendUpdate(input: z.input<typeof updateSchema>): Promise<{ ok: true; sent: number; failed: number } | Fail> {
  const admin = await requireAdmin()
  if (!admin) return fail("Admins only.")
  const parsed = updateSchema.safeParse(input)
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Check the form.")
  const { audience, subject, body, test } = parsed.data
  const cta = { label: "Open InvOnly", href: `${siteUrl()}/login` }

  if (test) {
    const sent = await sendEmail(admin.email, `[Test] ${subject}`, { heading: subject, lines: paragraphs(body, "there"), cta })
    return sent.ok ? { ok: true, sent: 1, failed: 0 } : fail(`The test didn’t send: ${sent.error}`)
  }

  const { data, error } = await select(audience, "id, name, email", false)
  if (error) return fail(error.message)
  const people = (data ?? []) as unknown as { id: string; name: string; email: string }[]
  if (!people.length) return fail("No one in that group.")
  const result = await sendBatch(
    people.map((p) => ({
      to: p.email,
      subject,
      body: { heading: subject, lines: paragraphs(body, p.name.split(/\s+/)[0] || "there"), cta },
      unsubscribeUrl: unsubscribeUrl(p.id),
    }))
  )
  await getSupabase()!
    .from("email_updates")
    .insert({ sent_by: admin.email, audience, subject, body, recipients: result.sent, failed: result.failed })
  return { ok: true, ...result }
}

export type SentUpdate = { id: string; created_at: string; audience: string; subject: string; recipients: number; failed: number; sent_by: string }

export async function adminListUpdates(): Promise<{ ok: true; rows: SentUpdate[] } | Fail> {
  if (!(await requireAdmin())) return fail("Admins only.")
  const { data, error } = await getSupabase()!
    .from("email_updates")
    .select("id, created_at, audience, subject, recipients, failed, sent_by")
    .order("created_at", { ascending: false })
    .limit(50)
  if (error) return fail(error.message)
  return { ok: true, rows: (data ?? []) as SentUpdate[] }
}

/** From the link in an update email. No sign-in needed: the token proves the link is genuine. */
export async function unsubscribe(id: string, token: string): Promise<{ ok: true } | Fail> {
  if (mode() === "demo") return fail("Not available here.")
  if (!z.uuid().safeParse(id).success || !validUnsubscribe(id, token)) return fail("That link isn’t valid.")
  const { error } = await getSupabase()!.from("candidate_leads").update({ email_opt_out: true }).eq("id", id)
  return error ? fail("We couldn’t update that. Please try again.") : { ok: true }
}
