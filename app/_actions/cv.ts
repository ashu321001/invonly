"use server"

import { getSupabase } from "@/lib/supabase/server"
import { mode } from "@/lib/server/env"
import { currentAccount } from "@/lib/server/auth"
import { logError } from "@/lib/server/alert"
import { extractCv, reportCv, type CvExtract, type CvReport } from "@/lib/server/ai"

const MAX_BYTES = 4 * 1024 * 1024
const PDF = "application/pdf"
const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"

type Fail = { ok: false; error: string }

async function myLead() {
  const account = await currentAccount()
  if (!account) return null
  const { data } = await getSupabase()!
    .from("candidate_leads")
    .select("id, cv_path, cv_extract, cv_report")
    .eq("account_id", account.id)
    .maybeSingle()
  return data
}

async function downloadPdf(path: string): Promise<string | null> {
  if (!path.toLowerCase().endsWith(".pdf")) return null
  const { data, error } = await getSupabase()!.storage.from("cvs").download(path)
  if (error || !data) return null
  return Buffer.from(await data.arrayBuffer()).toString("base64")
}

/**
 * Store the CV privately and, for PDFs, read it with Claude Haiku.
 * `live: false` means sign-in is off: the page uses its demo reader.
 */
export async function uploadCv(
  form: FormData
): Promise<{ ok: true; live: false } | { ok: true; live: true; extract: CvExtract | null } | Fail> {
  if (mode() !== "live") return { ok: true, live: false }
  const lead = await myLead()
  if (!lead) return { ok: false, error: "Please sign in again." }

  const file = form.get("file")
  if (!(file instanceof File)) return { ok: false, error: "Choose a file to upload." }
  if (file.size > MAX_BYTES) return { ok: false, error: "That file is over 4 MB. Try a smaller PDF." }
  const isPdf = file.type === PDF || file.name.toLowerCase().endsWith(".pdf")
  const isDocx = file.type === DOCX || file.name.toLowerCase().endsWith(".docx")
  if (!isPdf && !isDocx) return { ok: false, error: "Upload a PDF or Word (.docx) file." }

  const bytes = Buffer.from(await file.arrayBuffer())
  // Check the content, not just the name: PDFs start with %PDF-, .docx files are zip archives
  const realPdf = bytes.subarray(0, 5).toString("latin1") === "%PDF-"
  const realDocx = bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04
  if (isPdf ? !realPdf : !realDocx) return { ok: false, error: "That file doesn’t look like a real PDF or Word document." }
  const path = `${lead.id}/${Date.now()}.${isPdf ? "pdf" : "docx"}`
  const db = getSupabase()!
  const stored = await db.storage.from("cvs").upload(path, bytes, { contentType: isPdf ? PDF : DOCX, upsert: false })
  if (stored.error) {
    logError("CV upload", `Storage refused a CV: ${stored.error.message}`)
    return { ok: false, error: "We couldn’t save your CV. Please try again." }
  }

  const extract = isPdf ? await extractCv(bytes.toString("base64")) : null
  await db
    .from("candidate_leads")
    .update({ cv_path: path, cv_extract: extract, cv_report: null, ai_review: null, updated_at: new Date().toISOString() })
    .eq("id", lead.id)
  if (lead.cv_path) await db.storage.from("cvs").remove([lead.cv_path])
  return { ok: true, live: true, extract }
}

/** The member’s CV report, made once with Claude Haiku and then kept. */
export async function getCvReport(): Promise<
  { ok: true; live: false } | { ok: true; live: true; report: CvReport | null; hasCv: boolean } | Fail
> {
  if (mode() !== "live") return { ok: true, live: false }
  const lead = await myLead()
  if (!lead) return { ok: false, error: "Please sign in again." }
  if (lead.cv_report) return { ok: true, live: true, report: lead.cv_report as CvReport, hasCv: Boolean(lead.cv_path) }
  if (!lead.cv_path) return { ok: true, live: true, report: null, hasCv: false }

  const db = getSupabase()!
  const [pdf, profile] = await Promise.all([
    downloadPdf(lead.cv_path),
    db.from("candidate_profiles").select("profile").eq("lead_id", lead.id).maybeSingle(),
  ])
  const report = await reportCv(pdf, { profile: profile.data?.profile ?? null, cv: lead.cv_extract })
  if (report) await db.from("candidate_leads").update({ cv_report: report }).eq("id", lead.id)
  return { ok: true, live: true, report, hasCv: true }
}
