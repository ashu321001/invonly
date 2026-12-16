"use client"

import * as React from "react"
import Link from "next/link"
import { unsubscribe } from "@/app/_actions/updates"
import { Button } from "@/components/ui/button"

const noop = () => () => {}

export function UnsubscribeForm() {
  const params = React.useSyncExternalStore(noop, () => window.location.search, () => "")
  const [state, setState] = React.useState<"idle" | "pending" | "done" | string>("idle")

  async function go() {
    const q = new URLSearchParams(params)
    setState("pending")
    const res = await unsubscribe(q.get("id") ?? "", q.get("t") ?? "").catch(() => null)
    setState(res?.ok ? "done" : (res && !res.ok ? res.error : "Something went wrong. Try again."))
  }

  if (state === "done") {
    return (
      <div>
        <h1 className="font-display text-h1">You’re unsubscribed.</h1>
        <p className="mt-3 text-fg-soft">
          No more updates. We’ll still send sign-in codes and anything about your application, because you asked for
          those.
        </p>
        <Button asChild variant="outline" className="mt-8">
          <Link href="/">Back to InvOnly</Link>
        </Button>
      </div>
    )
  }

  return (
    <div>
      <h1 className="font-display text-h1">Stop InvOnly updates?</h1>
      <p className="mt-3 text-fg-soft">You won’t get news or reminders. Sign-in codes and decisions still arrive.</p>
      {state !== "idle" && state !== "pending" && <p role="alert" className="mt-4 text-sm text-danger">{state}</p>}
      <Button className="mt-8" size="lg" disabled={state === "pending" || !params} onClick={go}>
        {state === "pending" ? "Unsubscribing…" : "Unsubscribe"}
      </Button>
    </div>
  )
}
