"use client"

/** A job someone chose to apply to before they had an account: applied once they do */
const KEY = "io_pending_job"

export function rememberJob(slug: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ slug, at: Date.now() }))
  } catch {}
}

export function takePendingJob(): string | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    localStorage.removeItem(KEY)
    const { slug, at } = JSON.parse(raw) as { slug: string; at: number }
    // Only within a day of choosing it
    return Date.now() - at < 86_400_000 && /^[a-z0-9-]{3,120}$/.test(slug) ? slug : null
  } catch {
    return null
  }
}
