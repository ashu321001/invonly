import "server-only"
import { after } from "next/server"
import { adminEmails, siteUrl } from "./env"
import { sendEmail } from "./email"

/**
 * Log a server problem and email the admins about it, at most once per area
 * every 30 minutes per server instance, so a broken key doesn't flood the
 * inbox. Never include the person's details in `message`.
 */
const QUIET_MS = 30 * 60_000
const lastSent = new Map<string, number>()

export function logError(area: string, message: string) {
  console.error(`[${area}] ${message}`)
  const to = adminEmails()
  if (!to.length || !process.env.RESEND_API_KEY) return
  const now = Date.now()
  if (now - (lastSent.get(area) ?? 0) < QUIET_MS) return
  lastSent.set(area, now)
  const send = () =>
    Promise.all(
      to.map((a) =>
        sendEmail(a, `InvOnly problem: ${area}`, {
          heading: `Something failed: ${area}`,
          lines: [message, "Further alerts for this area are paused for 30 minutes. Check Vercel → Logs for details."],
          cta: { label: "Open admin", href: `${siteUrl()}/admin` },
        })
      )
    ).catch(() => {})
  // Send after the response, so the person isn't kept waiting
  try {
    after(send)
  } catch {
    void send()
  }
}
