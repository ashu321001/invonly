import "server-only"
import { getSupabase } from "@/lib/supabase/server"
import { sendEmail } from "./email"
import { siteUrl } from "./env"
import type { JobRow } from "./jobs"

/** Email the job's recruiter that someone applied */
export async function notifyRecruiterOfApplicant(j: Pick<JobRow, "id" | "title" | "recruiter_lead_id">, name: string) {
  if (!j.recruiter_lead_id) return
  const { data: rec } = await getSupabase()!.from("recruiter_leads").select("work_email, name").eq("id", j.recruiter_lead_id).maybeSingle()
  if (!rec) return
  await sendEmail(rec.work_email, `New applicant: ${j.title}`, {
    heading: `${name} applied to ${j.title}`,
    lines: ["They’re a reviewed InvOnly member, and their contact details are open to you because they applied."],
    cta: { label: "See applicants", href: `${siteUrl()}/r/jobs/${j.id}` },
  }).catch(() => {})
}

