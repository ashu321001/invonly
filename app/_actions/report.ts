"use server"

import { logError } from "@/lib/server/alert"

/** A page crashed in someone's browser. Only the message and path are sent. */
export async function reportClientError(message: string, path: string): Promise<void> {
  const m = String(message ?? "").slice(0, 300)
  const p = String(path ?? "").slice(0, 120)
  logError("page crash", `${p}: ${m}`)
}
