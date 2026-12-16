import "server-only"
import { Resend } from "resend"
import { adminEmails, siteUrl } from "./env"

let client: Resend | null | undefined
function resend(): Resend | null {
  if (client !== undefined) return client
  client = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null
  return client
}

/** Until a domain is verified in Resend, its test sender only reaches the account owner. */
const FROM = () => process.env.EMAIL_FROM || "InvOnly <onboarding@resend.dev>"

export async function sendEmail(to: string, subject: string, body: { heading: string; lines: string[]; code?: string; cta?: { label: string; href: string } }) {
  const r = resend()
  if (!r) return { ok: false as const, error: "Email isn’t set up." }
  const { error } = await r.emails.send({ from: FROM(), to, subject, html: render(body), text: renderText(body) })
  if (error) {
    console.error(`[email] ${subject}: ${error.message}`)
    return { ok: false as const, error: error.message }
  }
  return { ok: true as const }
}

/** Fire-and-forget notice to the admins; never blocks the person’s flow */
export async function notifyAdmins(subject: string, lines: string[], path: string) {
  const to = adminEmails()
  if (!to.length) return
  await Promise.all(to.map((a) => sendEmail(a, subject, { heading: subject, lines, cta: { label: "Open admin", href: `${siteUrl()}${path}` } }))).catch(() => {})
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)

function render(b: { heading: string; lines: string[]; code?: string; cta?: { label: string; href: string }; footer?: string }) {
  const unsub = b.footer ? ` <a href="${esc(b.footer)}" style="color:#71717a">Unsubscribe from updates</a>` : ""
  return `<!doctype html><html><body style="margin:0;background:#0b0c0e;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#15171b;border:1px solid #26292f;border-radius:16px;padding:32px">
<tr><td style="color:#d4ff3f;font-weight:700;font-size:15px;letter-spacing:.02em">InvOnly</td></tr>
<tr><td style="padding-top:20px;color:#f4f4f5;font-size:22px;font-weight:600;line-height:1.3">${esc(b.heading)}</td></tr>
${b.lines.map((l) => `<tr><td style="padding-top:12px;color:#a1a1aa;font-size:15px;line-height:1.6">${esc(l)}</td></tr>`).join("")}
${b.code ? `<tr><td style="padding-top:24px"><div style="display:inline-block;background:#0b0c0e;border:1px solid #26292f;border-radius:12px;padding:14px 22px;color:#f4f4f5;font-size:30px;font-weight:700;letter-spacing:.3em;font-family:ui-monospace,Menlo,monospace">${esc(b.code)}</div></td></tr>` : ""}
${b.cta ? `<tr><td style="padding-top:24px"><a href="${esc(b.cta.href)}" style="display:inline-block;background:#d4ff3f;color:#0b0c0e;text-decoration:none;font-weight:600;padding:12px 20px;border-radius:10px">${esc(b.cta.label)}</a></td></tr>` : ""}
<tr><td style="padding-top:28px;color:#52525b;font-size:12px;line-height:1.5">The premium candidate portal. We never charge candidates.${unsub}</td></tr>
</table></td></tr></table></body></html>`
}

function renderText(b: { heading: string; lines: string[]; code?: string; cta?: { label: string; href: string } }) {
  return [b.heading, "", ...b.lines, b.code ? `\nYour code: ${b.code}` : "", b.cta ? `\n${b.cta.label}: ${b.cta.href}` : ""].join("\n")
}

type BatchMessage = {
  to: string
  subject: string
  body: { heading: string; lines: string[]; cta?: { label: string; href: string } }
  unsubscribeUrl: string
}

/** Send many personal emails, 100 per request, each with its own unsubscribe link */
export async function sendBatch(messages: BatchMessage[]): Promise<{ sent: number; failed: number }> {
  const r = resend()
  if (!r) return { sent: 0, failed: messages.length }
  let sent = 0
  let failed = 0
  for (let i = 0; i < messages.length; i += 100) {
    const chunk = messages.slice(i, i + 100)
    const { error } = await r.batch.send(
      chunk.map((m) => {
        const body = { ...m.body, lines: [...m.body.lines], footer: m.unsubscribeUrl }
        return {
          from: FROM(),
          to: m.to,
          subject: m.subject,
          html: render(body),
          text: `${renderText(body)}\n\nUnsubscribe from updates: ${m.unsubscribeUrl}`,
          headers: {
            "List-Unsubscribe": `<${m.unsubscribeUrl}>`,
            "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
          },
        }
      })
    )
    if (error) {
      console.error(`[email] batch: ${error.message}`)
      failed += chunk.length
    } else sent += chunk.length
  }
  return { sent, failed }
}
