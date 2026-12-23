"use client"

import * as React from "react"
import Script from "next/script"

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string
      reset: (id?: string) => void
      remove: (id: string) => void
    }
  }
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY

/** True when the bot check is switched on for this site */
export const turnstileOn = Boolean(SITE_KEY)

/**
 * Cloudflare Turnstile. Invisible for most people; shows a small check only
 * when Cloudflare isn't sure. Reports a token (or "" when it expires).
 */
export function Turnstile({ onToken }: { onToken: (token: string) => void }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const widget = React.useRef<string | null>(null)
  const [loaded, setLoaded] = React.useState(() => typeof window !== "undefined" && Boolean(window.turnstile))
  const report = React.useRef(onToken)
  React.useEffect(() => {
    report.current = onToken
  }, [onToken])

  React.useEffect(() => {
    if (!SITE_KEY || !loaded || !ref.current || !window.turnstile || widget.current) return
    widget.current = window.turnstile.render(ref.current, {
      sitekey: SITE_KEY,
      appearance: "interaction-only",
      theme: "dark",
      callback: (t: string) => report.current(t),
      "expired-callback": () => report.current(""),
      "error-callback": () => report.current(""),
    })
    return () => {
      if (widget.current && window.turnstile) window.turnstile.remove(widget.current)
      widget.current = null
    }
  }, [loaded])

  if (!SITE_KEY) return null
  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={() => setLoaded(true)}
      />
      <div ref={ref} className="min-h-0 empty:hidden" />
    </>
  )
}
