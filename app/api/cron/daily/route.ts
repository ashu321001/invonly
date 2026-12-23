import { getSupabase } from "@/lib/supabase/server"
import { sendTelegram, telegramEnabled } from "@/lib/server/telegram"
import { sendWeeklyDigest } from "@/lib/server/digest"

/**
 * Daily lead summary to Telegram. Vercel Cron calls this once a day
 * (vercel.json) with "Authorization: Bearer $CRON_SECRET".
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 })
  }
  const db = getSupabase()
  if (!db) return Response.json({ sent: false, reason: "not configured" })

  // Mondays (India time): new matching jobs to each member, if any
  const weekday = new Date(Date.now() + 5.5 * 60 * 60_000).getUTCDay()
  const digest = weekday === 1 && process.env.RESEND_API_KEY ? await sendWeeklyDigest().catch(() => null) : null
  if (!telegramEnabled()) return Response.json({ sent: false, reason: "telegram not configured", digest })

  // "Yesterday" in India time
  const ist = 5.5 * 60 * 60_000
  const todayIst = new Date(Date.now() + ist)
  todayIst.setUTCHours(0, 0, 0, 0)
  const end = new Date(todayIst.getTime() - ist).toISOString()
  const start = new Date(todayIst.getTime() - ist - 24 * 60 * 60_000).toISOString()
  const day = new Date(todayIst.getTime() - 24 * 60 * 60_000).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" })

  const count = async (table: string, build: (q: ReturnType<ReturnType<NonNullable<typeof db>["from"]>["select"]>) => unknown) => {
    const { count, error } = (await build(db.from(table).select("id", { count: "exact", head: true }))) as { count: number | null; error: unknown }
    return error ? "?" : String(count ?? 0)
  }
  const between = (col: string) => (q: any) => q.gte(col, start).lt(col, end) // eslint-disable-line @typescript-eslint/no-explicit-any

  const [signups, submitted, verified, recruiters, toReview, recruitersPending, total, members, jobsLive, applications] = await Promise.all([
    count("candidate_leads", between("created_at")),
    count("candidate_leads", between("submitted_at")),
    count("candidate_leads", between("verified_at")),
    count("recruiter_leads", between("created_at")),
    count("candidate_leads", (q: any) => q.not("submitted_at", "is", null).is("decision", null)), // eslint-disable-line @typescript-eslint/no-explicit-any
    count("recruiter_leads", (q: any) => q.eq("status", "pending_verification")), // eslint-disable-line @typescript-eslint/no-explicit-any
    count("candidate_leads", (q) => q),
    count("candidate_leads", (q: any) => q.eq("decision", "accepted")), // eslint-disable-line @typescript-eslint/no-explicit-any
    count("jobs", (q: any) => q.eq("status", "live").gt("expires_at", new Date().toISOString())), // eslint-disable-line @typescript-eslint/no-explicit-any
    count("job_applications", between("created_at")),
  ])

  const sent = await sendTelegram(
    `☀️ InvOnly daily summary · ${day}`,
    [
      ["New candidate sign-ups", signups],
      ["Profiles submitted", submitted],
      ["Emails verified", verified],
      ["New recruiter sign-ups", recruiters],
      ["Job applications", applications],
      "",
      ["Waiting for your review", toReview],
      ["Recruiters to verify", recruitersPending],
      ["All candidates", total],
      ["Accepted members", members],
      ["Live jobs", jobsLive],
      ...(digest ? ["", ["Weekly job emails sent", String(digest.sent)] as [string, string]] : []),
    ],
    "/admin"
  )
  return Response.json({ sent })
}
