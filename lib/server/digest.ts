import "server-only"
import { getSupabase } from "@/lib/supabase/server"
import { sendBatch } from "@/lib/server/email"
import { siteUrl } from "@/lib/server/env"
import { unsubscribeUrl } from "@/lib/server/tokens"
import { JOB_COLS, normalizeProfile, rowToJob, type JobRow } from "@/lib/server/jobs"
import { jobPay, jobPlace, matchJob } from "@/lib/jobs"

/**
 * Monday email: new jobs from the last 7 days that fit each member's
 * preferences. Only members who haven't unsubscribed, and only when there's
 * at least one fit.
 */
export async function sendWeeklyDigest(): Promise<{ members: number; sent: number }> {
  const db = getSupabase()
  if (!db) return { members: 0, sent: 0 }
  const since = new Date(Date.now() - 7 * 86_400_000).toISOString()
  const [jobsRes, leadsRes] = await Promise.all([
    db.from("jobs").select(JOB_COLS).eq("status", "live").gt("expires_at", new Date().toISOString()).gte("created_at", since).limit(300),
    db
      .from("candidate_leads")
      .select("id, name, email, email_opt_out, candidate_profiles ( profile )")
      .eq("decision", "accepted")
      .eq("email_opt_out", false)
      .limit(5000),
  ])
  const jobs = ((jobsRes.data ?? []) as JobRow[]).map((r) => rowToJob(r))
  if (!jobs.length || leadsRes.error) return { members: 0, sent: 0 }
  type Lead = { id: string; name: string; email: string; candidate_profiles: { profile: unknown } | { profile: unknown }[] | null }
  const messages = []
  for (const l of (leadsRes.data ?? []) as unknown as Lead[]) {
    const raw = Array.isArray(l.candidate_profiles) ? l.candidate_profiles[0]?.profile : l.candidate_profiles?.profile
    const { profile, searchable } = normalizeProfile(raw)
    if (!searchable) continue
    const fits = jobs
      .map((job) => ({ job, m: matchJob(job, profile) }))
      .filter(({ m }) => m.fit && !m.blocked)
      .sort((a, b) => b.m.score - a.m.score)
      .slice(0, 5)
    if (!fits.length) continue
    const first = l.name.split(" ")[0] || "there"
    messages.push({
      to: l.email,
      subject: fits.length === 1 ? `A new role for you: ${fits[0].job.title}` : `${fits.length} new roles that fit you`,
      unsubscribeUrl: unsubscribeUrl(l.id),
      body: {
        heading: `New this week, ${first}`,
        lines: [
          "Roles posted on InvOnly in the last 7 days that match your field, pay floor and locations:",
          ...fits.map(({ job }) => `• ${job.title} at ${job.companyName}: ${jobPay(job)}, ${jobPlace(job)}. ${siteUrl()}/jobs/${job.slug}`),
        ],
        cta: { label: "See all your matches", href: `${siteUrl()}/matches` },
      },
    })
  }
  if (!messages.length) return { members: 0, sent: 0 }
  const res = await sendBatch(messages)
  return { members: messages.length, sent: res.sent }
}
