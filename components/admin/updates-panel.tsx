"use client"

import * as React from "react"
import { DownloadIcon, Loader2Icon } from "lucide-react"
import { toast } from "sonner"
import {
  adminAudienceCount,
  adminExportCandidates,
  adminListUpdates,
  adminSendUpdate,
  type Audience,
  type SentUpdate,
} from "@/app/_actions/updates"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

const groups: { id: Audience; label: string }[] = [
  { id: "all", label: "Everyone" },
  { id: "in_progress", label: "Haven’t submitted" },
  { id: "to_review", label: "Waiting for review" },
  { id: "accepted", label: "Accepted" },
  { id: "waitlist", label: "Waitlist" },
  { id: "not_now", label: "Not now" },
]
const groupLabel = (id: string) => groups.find((g) => g.id === id)?.label ?? id

function download(csv: string, name: string) {
  const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }))
  const a = document.createElement("a")
  a.href = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
}

export function UpdatesPanel() {
  const [audience, setAudience] = React.useState<Audience>("in_progress")
  const [count, setCount] = React.useState<number | null>(null)
  const [subject, setSubject] = React.useState("")
  const [body, setBody] = React.useState("")
  const [busy, setBusy] = React.useState<"export" | "test" | "send" | null>(null)
  const [confirming, setConfirming] = React.useState(false)
  const [history, setHistory] = React.useState<SentUpdate[] | null>(null)
  const [tick, setTick] = React.useState(0)

  React.useEffect(() => {
    let gone = false
    adminAudienceCount(audience).then((r) => !gone && setCount(r.ok ? r.count : null)).catch(() => {})
    return () => {
      gone = true
    }
  }, [audience, tick])

  React.useEffect(() => {
    let gone = false
    adminListUpdates().then((r) => !gone && setHistory(r.ok ? r.rows : [])).catch(() => !gone && setHistory([]))
    return () => {
      gone = true
    }
  }, [tick])

  async function exportCsv() {
    setBusy("export")
    const r = await adminExportCandidates(audience).catch(() => null)
    setBusy(null)
    if (!r?.ok) return toast.error(r?.error ?? "Export failed.")
    download(r.csv, `invonly-${audience}-${new Date().toISOString().slice(0, 10)}.csv`)
    toast.success(`Exported ${r.count} ${r.count === 1 ? "person" : "people"}.`)
  }

  async function send(test: boolean) {
    setBusy(test ? "test" : "send")
    const r = await adminSendUpdate({ audience, subject, body, test }).catch(() => null)
    setBusy(null)
    setConfirming(false)
    if (!r?.ok) return toast.error(r?.error ?? "Sending failed.")
    if (test) return toast.success("Test sent to your inbox.")
    toast.success(`Sent to ${r.sent}${r.failed ? `, ${r.failed} failed` : ""}.`)
    setSubject("")
    setBody("")
    setTick((t) => t + 1)
  }

  const ready = subject.trim().length >= 3 && body.trim().length >= 10

  return (
    <div className="grid gap-8">
      <header>
        <p className="text-sm font-semibold text-lime">Admin</p>
        <h1 className="mt-1 font-display text-h1">Updates & export</h1>
        <p className="mt-2 text-fg-muted">
          Email a group of candidates, or download them as a spreadsheet. People who unsubscribed are skipped automatically.
        </p>
      </header>

      <section className="grid gap-3">
        <h2 className="text-sm font-semibold text-fg-soft">Group</h2>
        <div role="tablist" aria-label="Choose a group" className="flex flex-wrap gap-1.5">
          {groups.map((g) => (
            <button
              key={g.id}
              type="button"
              role="tab"
              aria-selected={audience === g.id}
              onClick={() => {
                setCount(null)
                setConfirming(false)
                setAudience(g.id)
              }}
              className={cn(
                "rounded-full border px-3 py-1.5 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/30",
                audience === g.id ? "border-lime/40 bg-lime/10 text-lime" : "border-hairline text-fg-muted hover:text-fg"
              )}
            >
              {g.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-sm text-fg-muted">
            {count === null ? "Counting…" : `${count} ${count === 1 ? "person" : "people"} can be emailed`}
          </p>
          <Button variant="outline" size="sm" onClick={exportCsv} disabled={busy !== null}>
            {busy === "export" ? <Loader2Icon className="animate-spin" /> : <DownloadIcon />}
            Export CSV
          </Button>
        </div>
      </section>

      <section className="panel grid gap-4 rounded-2xl p-5 sm:p-6">
        <h2 className="font-display text-h3">Send an update</h2>
        <div className="grid gap-2">
          <Label htmlFor="u-subject">Subject</Label>
          <Input id="u-subject" value={subject} maxLength={120} onChange={(e) => setSubject(e.target.value)} placeholder="Finish your InvOnly profile" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="u-body">Message</Label>
          <Textarea
            id="u-body"
            rows={8}
            maxLength={4000}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={"Hi {first_name},\n\nYou’re a few minutes away from finishing your profile…"}
          />
          <p className="text-xs text-fg-muted">
            Leave a blank line between paragraphs. <code>{"{first_name}"}</code> becomes each person’s first name. A “Open InvOnly”
            button and an unsubscribe link are added automatically.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" disabled={!ready || busy !== null} onClick={() => send(true)}>
            {busy === "test" && <Loader2Icon className="animate-spin" />}
            Send test to me
          </Button>
          {!confirming ? (
            <Button disabled={!ready || !count || busy !== null} onClick={() => setConfirming(true)}>
              Send to {count ?? "…"} {count === 1 ? "person" : "people"}
            </Button>
          ) : (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-warn/40 bg-warn/10 px-3 py-2">
              <span className="text-sm">
                Email {count} in “{groupLabel(audience)}”? This can’t be undone.
              </span>
              <Button size="sm" disabled={busy !== null} onClick={() => send(false)}>
                {busy === "send" && <Loader2Icon className="animate-spin" />}
                Yes, send
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setConfirming(false)}>
                Cancel
              </Button>
            </div>
          )}
        </div>
      </section>

      <section className="grid gap-3">
        <h2 className="text-sm font-semibold text-fg-soft">Sent</h2>
        {!history ? (
          <p className="text-sm text-fg-muted">Loading…</p>
        ) : history.length === 0 ? (
          <p className="text-sm text-fg-muted">Nothing sent yet.</p>
        ) : (
          <ul className="grid gap-2">
            {history.map((h) => (
              <li key={h.id} className="panel flex flex-wrap items-baseline justify-between gap-2 rounded-xl px-4 py-3">
                <span className="font-medium">{h.subject}</span>
                <span className="text-sm text-fg-muted">
                  {groupLabel(h.audience)} · {h.recipients} sent{h.failed ? ` · ${h.failed} failed` : ""} ·{" "}
                  {new Date(h.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
