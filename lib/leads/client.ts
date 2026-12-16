"use client"

import type { Profile } from "@/types/profile"

const SOURCE_KEY = "invonly-source"

export type LeadSource = Partial<
  Record<"utm_source" | "utm_medium" | "utm_campaign" | "utm_content" | "utm_term" | "referrer" | "landing" | "at", string>
>

/** Remember where someone first came from: their first visit wins. */
export function captureSource() {
  try {
    if (localStorage.getItem(SOURCE_KEY)) return
    const url = new URL(window.location.href)
    const source: LeadSource = { landing: url.pathname, at: new Date().toISOString() }
    for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const) {
      const v = url.searchParams.get(k)
      if (v) source[k] = v.slice(0, 150)
    }
    if (document.referrer) {
      const ref = new URL(document.referrer)
      if (ref.host !== url.host) source.referrer = ref.host
    }
    localStorage.setItem(SOURCE_KEY, JSON.stringify(source))
  } catch {
    // Storage blocked or a malformed URL: attribution is optional
  }
}

export function readSource(): LeadSource {
  try {
    return JSON.parse(localStorage.getItem(SOURCE_KEY) ?? "{}") as LeadSource
  } catch {
    return {}
  }
}

export function newLeadId(): string {
  return crypto.randomUUID()
}

/** Only the answers, never store internals */
export function profileSnapshot(p: Profile & { searchable?: boolean; preferencesUpdatedAt?: string | null }): Record<string, unknown> {
  return {
    cv: p.cv,
    employment: p.employment,
    pay: p.pay,
    preferences: p.preferences,
    expectations: p.expectations,
    education: p.education,
    privacy: p.privacy,
    searchable: p.searchable,
    preferencesUpdatedAt: p.preferencesUpdatedAt,
  }
}

/** Lead capture must never get in someone's way: swallow every failure. */
export function quietly(call: () => Promise<unknown>) {
  try {
    void call().catch(() => {})
  } catch {
    // ignore
  }
}
