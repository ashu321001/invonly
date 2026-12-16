import { getSupabase } from "@/lib/supabase/server"
import { sendTelegram, telegramEnabled } from "@/lib/server/telegram"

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
  if (!db || !telegramEnabled()) return Response.json({ sent: false, reason: "not configured" })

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

  const [signups, submitted, verified, recruiters, toReview, recruitersPending, total, members] = await Promise.all([
    count("candidate_leads", between("created_at")),
    count("candidate_leads", between("submitted_at")),
    count("candidate_leads", between("verified_at")),
    count("recruiter_leads", between("created_at")),
    count("candidate_leads", (q: any) => q.not("submitted_at", "is", null).is("decision", null)), // eslint-disable-line @typescript-eslint/no-explicit-any
    count("recruiter_leads", (q: any) => q.eq("status", "pending_verification")), // eslint-disable-line @typescript-eslint/no-explicit-any
    count("candidate_leads", (q) => q),
    count("candidate_leads", (q: any) => q.eq("decision", "accepted")), // eslint-disable-line @typescript-eslint/no-explicit-any
  ])

  const sent = await sendTelegram(
    `☀️ InvOnly daily summary · ${day}`,
    [
      ["New candidate sign-ups", signups],
      ["Profiles submitted", submitted],
      ["Emails verified", verified],
      ["New recruiter sign-ups", recruiters],
      "",
      ["Waiting for your review", toReview],
      ["Recruiters to verify", recruitersPending],
      ["All candidates", total],
      ["Accepted members", members],
    ],
    "/admin"
  )
  return Response.json({ sent })
}
