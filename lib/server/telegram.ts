import "server-only"
import { after } from "next/server"
import { siteUrl } from "./env"

/**
 * Lead alerts to Telegram (@Invonly_bot). Needs TELEGRAM_BOT_TOKEN and
 * TELEGRAM_CHAT_ID (comma-separated for several chats or a group).
 * Never blocks or fails the person's request: sends after the response.
 */
const chats = () =>
  (process.env.TELEGRAM_CHAT_ID ?? "")
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean)

export const telegramEnabled = () => Boolean(process.env.TELEGRAM_BOT_TOKEN && chats().length)

const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!)

/** Lines as [label, value]; empty values are left out */
export type TgLine = [string, string | null | undefined] | string

export async function sendTelegram(title: string, lines: TgLine[], path?: string): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN
  if (!token || !chats().length) return false
  const body = lines
    .map((l) => (typeof l === "string" ? esc(l) : l[1] ? `<b>${esc(l[0])}:</b> ${esc(l[1])}` : null))
    .filter(Boolean)
    .join("\n")
  const text = `<b>${esc(title)}</b>${body ? `\n\n${body}` : ""}`
  const reply_markup = path ? { inline_keyboard: [[{ text: "Open in admin", url: `${siteUrl()}${path}` }]] } : undefined
  const results = await Promise.all(
    chats().map((chat_id) =>
      fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ chat_id, text, parse_mode: "HTML", disable_web_page_preview: true, reply_markup }),
        signal: AbortSignal.timeout(5000),
      })
        .then(async (r) => {
          if (!r.ok) console.error(`[telegram] ${r.status}: ${(await r.text()).slice(0, 200)}`)
          return r.ok
        })
        .catch((e) => {
          console.error(`[telegram] ${e instanceof Error ? e.message : "send failed"}`)
          return false
        })
    )
  )
  return results.some(Boolean)
}

/** Fire-and-forget version for request handlers */
export function alertTelegram(title: string, lines: TgLine[], path?: string) {
  if (!telegramEnabled()) return
  const send = () => sendTelegram(title, lines, path).then(() => {})
  try {
    after(send)
  } catch {
    void send()
  }
}
