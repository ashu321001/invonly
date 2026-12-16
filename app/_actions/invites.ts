"use server"

import { randomInt } from "node:crypto"
import { z } from "zod"
import { getSupabase } from "@/lib/supabase/server"
import { isAdminEmail, mode, siteUrl } from "@/lib/server/env"
import { currentAccount } from "@/lib/server/auth"

/**
 * Real invite codes. Every accepted member gets a few to share; admins can
 * make more. Codes are optional: anyone can apply without one.
 */

type Fail = { ok: false; error: string }
const fail = (error: string): Fail => ({ ok: false, error })

/** No 0/O or 1/I, so codes survive being read aloud or retyped */
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
const MEMBER_INVITES = 3

function newCode() {
  let body = ""
  for (let i = 0; i < 4; i++) body += ALPHABET[randomInt(ALPHABET.length)]
  return `IO-${body}`
}

const codeSchema = z.string().trim().toUpperCase().regex(/^IO-[A-Z0-9]{4}$/)

export type InviteCheck =
  | { ok: true; live: false }
  | { ok: true; live: true; status: "valid" | "used" | "unknown"; inviter: { name: string; role: string; memberSince: string } | null }

/** Look up a code someone typed in on the join page */
export async function checkInviteCode(raw: string): Promise<InviteCheck | Fail> {
  if (mode() === "demo") return { ok: true, live: false }
  const parsed = codeSchema.safeParse(raw)
  if (!parsed.success) return { ok: true, live: true, status: "unknown", inviter: null }
  const db = getSupabase()!
  const { data } = await db.from("invite_codes").select("code, uses, max_uses, owner_lead_id, created_at").eq("code", parsed.data).maybeSingle()
  if (!data) return { ok: true, live: true, status: "unknown", inviter: null }
  const status = data.uses >= data.max_uses ? "used" : "valid"
  if (!data.owner_lead_id) {
    return { ok: true, live: true, status, inviter: { name: "The InvOnly team", role: "Membership", memberSince: data.created_at } }
  }
  const [lead, profile] = await Promise.all([
    db.from("candidate_leads").select("name, decided_at").eq("id", data.owner_lead_id).maybeSingle(),
    db.from("candidate_profiles").select("profile").eq("lead_id", data.owner_lead_id).maybeSingle(),
  ])
  // Only the first name and title: the person joining learns no more than that
  const first = (lead.data?.name ?? "A member").split(/\s+/)[0]
  const employment = (profile.data?.profile as { employment?: { title?: string } } | null)?.employment
  return {
    ok: true,
    live: true,
    status,
    inviter: { name: first, role: employment?.title || "InvOnly member", memberSince: lead.data?.decided_at ?? data.created_at },
  }
}

export type MyInvites = {
  ok: true
  live: true
  shareBase: string
  codes: { code: string; uses: number; maxUses: number }[]
  joined: { firstName: string; status: "applied" | "accepted" }[]
}

/** The signed-in member’s codes, made on first visit; only accepted members get them */
export async function getMyInvites(): Promise<MyInvites | { ok: true; live: false } | Fail> {
  if (mode() !== "live") return { ok: true, live: false }
  const account = await currentAccount()
  if (!account) return fail("Please sign in again.")
  const db = getSupabase()!
  const { data: lead } = await db.from("candidate_leads").select("id, decision").eq("account_id", account.id).maybeSingle()
  if (!lead) return fail("We couldn’t find your profile.")
  if (lead.decision !== "accepted") return fail("Invites open once you’re accepted.")

  let { data: codes } = await db.from("invite_codes").select("code, uses, max_uses").eq("owner_lead_id", lead.id).order("created_at")
  if (!codes || codes.length === 0) {
    const fresh: { code: string; owner_lead_id: string; created_by: string }[] = []
    while (fresh.length < MEMBER_INVITES) {
      const code = newCode()
      if (!fresh.some((f) => f.code === code)) fresh.push({ code, owner_lead_id: lead.id, created_by: "member" })
    }
    // A clash with an existing code just skips that one; the member sees the rest
    await db.from("invite_codes").upsert(fresh, { onConflict: "code", ignoreDuplicates: true })
    ;({ data: codes } = await db.from("invite_codes").select("code, uses, max_uses").eq("owner_lead_id", lead.id).order("created_at"))
  }
  const { data: friends } = await db
    .from("candidate_leads")
    .select("name, decision")
    .eq("referred_by_lead_id", lead.id)
    .order("created_at", { ascending: false })
  return {
    ok: true,
    live: true,
    shareBase: `${siteUrl()}/join`,
    codes: (codes ?? []).map((c) => ({ code: c.code, uses: c.uses, maxUses: c.max_uses })),
    joined: (friends ?? []).map((f) => ({
      firstName: (f.name as string).split(/\s+/)[0],
      status: f.decision === "accepted" ? "accepted" : "applied",
    })),
  }
}

/* ---------------- Admin ---------------- */

async function requireAdmin() {
  if (mode() !== "live") return null
  const account = await currentAccount()
  return account && isAdminEmail(account.email) ? account : null
}

export type AdminInvite = { code: string; uses: number; max_uses: number; note: string | null; created_at: string; owner: string | null }

export async function adminListInvites(): Promise<{ ok: true; rows: AdminInvite[] } | Fail> {
  if (!(await requireAdmin())) return fail("Admins only.")
  const { data, error } = await getSupabase()!
    .from("invite_codes")
    .select("code, uses, max_uses, note, created_at, owner:candidate_leads!invite_codes_owner_lead_id_fkey(name)")
    .order("created_at", { ascending: false })
    .limit(300)
  if (error) return fail(error.message)
  return {
    ok: true,
    rows: (data ?? []).map((r) => {
      const owner = r.owner as { name?: string } | { name?: string }[] | null
      const name = Array.isArray(owner) ? owner[0]?.name : owner?.name
      return { code: r.code, uses: r.uses, max_uses: r.max_uses, note: r.note, created_at: r.created_at, owner: name ?? null }
    }),
  }
}

const createSchema = z.object({
  count: z.number().int().min(1).max(50),
  maxUses: z.number().int().min(1).max(1000),
  note: z.string().trim().max(120).default(""),
})

export async function adminCreateInvites(input: z.input<typeof createSchema>): Promise<{ ok: true; codes: string[] } | Fail> {
  const admin = await requireAdmin()
  if (!admin) return fail("Admins only.")
  const parsed = createSchema.safeParse(input)
  if (!parsed.success) return fail("Check the numbers.")
  const { count, maxUses, note } = parsed.data
  const rows = new Map<string, { code: string; max_uses: number; note: string | null; created_by: string }>()
  while (rows.size < count) {
    const code = newCode()
    rows.set(code, { code, max_uses: maxUses, note: note || null, created_by: admin.email })
  }
  const { data, error } = await getSupabase()!
    .from("invite_codes")
    .upsert([...rows.values()], { onConflict: "code", ignoreDuplicates: true })
    .select("code")
  if (error) return fail(error.message)
  return { ok: true, codes: (data ?? []).map((d) => d.code) }
}
