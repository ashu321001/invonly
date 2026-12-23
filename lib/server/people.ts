import "server-only"
import { getSupabase } from "@/lib/supabase/server"
import { currentAccount, type Account } from "./auth"
import { isAdminEmail } from "./env"
import type { Company } from "@/types/recruiter"

/** Who is asking: the signed-in recruiter or candidate, looked up on every call */

export type RecruiterCtx = {
  account: Account
  admin: boolean
  lead: {
    id: string
    name: string
    title: string | null
    work_email: string
    company: Company
    status: "pending_verification" | "verified" | "rejected"
    credits: number
  }
}

const REC_COLS = "id, name, title, work_email, company, company_name, company_domain, status, credits"

/** The InvOnly team posts jobs and searches as a company of its own */
const TEAM_COMPANY: Company = {
  id: "c-invonly",
  name: "InvOnly",
  domain: "invonly.in",
  sector: "Recruiting",
  stage: "early",
  stageLabel: "Early stage",
  size: "1–10",
}

type RecRow = {
  id: string
  name: string
  title: string | null
  work_email: string
  company: Partial<Company> | null
  company_name: string | null
  company_domain: string | null
  status: RecruiterCtx["lead"]["status"]
  credits: number | null
}

function toLead(r: RecRow): RecruiterCtx["lead"] {
  const c = r.company ?? {}
  return {
    id: r.id,
    name: r.name,
    title: r.title,
    work_email: r.work_email,
    status: r.status,
    credits: r.credits ?? 0,
    company: {
      id: c.id ?? `c-${(r.company_domain ?? "").replace(/[^a-z0-9]/g, "-")}`,
      name: c.name ?? r.company_name ?? "Company",
      domain: c.domain ?? r.company_domain ?? "",
      sector: c.sector ?? "",
      stage: c.stage ?? "growth",
      stageLabel: c.stageLabel ?? "",
      size: c.size ?? "",
    },
  }
}

/**
 * The signed-in recruiter's latest access record. Admins get an "InvOnly team"
 * record made for them, verified, so they can post jobs for companies.
 */
export async function recruiterFor(account: Account): Promise<RecruiterCtx["lead"] | null> {
  const db = getSupabase()
  if (!db) return null
  const own = await db
    .from("recruiter_leads")
    .select(REC_COLS)
    .eq("account_id", account.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle()
  if (own.data) return toLead(own.data as RecRow)
  if (!isAdminEmail(account.email)) return null
  const id = crypto.randomUUID()
  const made = await db
    .from("recruiter_leads")
    .insert({
      id,
      account_id: account.id,
      name: "InvOnly team",
      work_email: account.email,
      title: "Talent partner",
      company_name: TEAM_COMPANY.name,
      company_domain: TEAM_COMPANY.domain,
      company: TEAM_COMPANY,
      hires_for: [],
      status: "verified",
      credits: 1000,
      source: { via: "admin" },
    })
    .select(REC_COLS)
    .single()
  return made.data ? toLead(made.data as RecRow) : null
}

export async function currentRecruiter(opts: { verified?: boolean } = { verified: true }): Promise<RecruiterCtx | null> {
  const account = await currentAccount()
  if (!account) return null
  const lead = await recruiterFor(account)
  if (!lead) return null
  if (opts.verified !== false && lead.status !== "verified") return null
  return { account, admin: isAdminEmail(account.email), lead }
}

export type CandidateCtx = {
  account: Account
  lead: { id: string; name: string; email: string; decision: string | null; submitted_at: string | null }
}

export async function currentCandidate(): Promise<CandidateCtx | null> {
  const account = await currentAccount()
  const db = getSupabase()
  if (!account || !db) return null
  const { data } = await db
    .from("candidate_leads")
    .select("id, name, email, decision, submitted_at")
    .eq("account_id", account.id)
    .maybeSingle()
  return data ? { account, lead: data } : null
}
