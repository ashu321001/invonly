"use client"

import * as React from "react"
import Link from "next/link"
import { ChevronRightIcon, SearchIcon } from "lucide-react"
import { adminListCandidates, adminOverview, type CandidateFilter, type CandidateRow } from "@/app/_actions/admin"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

const TABS: { id: CandidateFilter; label: string }[] = [
  { id: "to_review", label: "To review" },
  { id: "in_progress", label: "In progress" },
  { id: "accepted", label: "Accepted" },
  { id: "waitlist", label: "Waitlist" },
  { id: "not_now", label: "Not now" },
  { id: "all", label: "All" },
]

const TARGET_HOURS = 72

const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })

export function hoursSince(iso: string) {
  return Math.floor((Date.now() - new Date(iso).getTime()) / 3_600_000)
}

export function DecisionBadge({ decision }: { decision: CandidateRow["decision"] }) {
  if (decision === "accepted") return <Badge variant="positive">Accepted</Badge>
  if (decision === "waitlist") return <Badge variant="caution">Waitlist</Badge>
  if (decision === "not_now") return <Badge variant="destructive">Not now</Badge>
  return null
}

export function CandidateQueue() {
  const [tab, setTab] = React.useState<CandidateFilter>("to_review")
  const [query, setQuery] = React.useState("")
  const [counts, setCounts] = React.useState<Record<string, number> | null>(null)
  const [ai, setAi] = React.useState(false)
  const [rows, setRows] = React.useState<CandidateRow[] | null>(null)
  const [error, setError] = React.useState<string>()

  React.useEffect(() => {
    adminOverview().then((r) => {
      if (r.ok) {
        setCounts(r.counts)
        setAi(r.aiEnabled)
      }
    })
  }, [])

  React.useEffect(() => {
    let gone = false
    const t = setTimeout(() => {
      adminListCandidates(tab, query)
        .then((r) => {
          if (gone) return
          if (r.ok) {
            setRows(r.rows)
            setError(undefined)
          } else setError(r.error)
        })
        .catch(() => !gone && setError("Couldn’t load applications."))
    }, query ? 300 : 0)
    return () => {
      gone = true
      clearTimeout(t)
    }
  }, [tab, query])

  return (
    <div className="grid gap-7">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-lime">Admin</p>
          <h1 className="mt-1 font-display text-h1">Applications</h1>
          <p className="mt-2 text-fg-muted">
            Review within {TARGET_HOURS} hours of submission. Oldest first.
            {!ai && " Add ANTHROPIC_API_KEY to get AI summaries."}
          </p>
        </div>
        {counts && counts.recruiters_pending > 0 && (
          <Link href="/admin/recruiters" className="text-sm text-lime underline underline-offset-4">
            {counts.recruiters_pending} recruiter{counts.recruiters_pending === 1 ? "" : "s"} to verify
          </Link>
        )}
      </header>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div role="tablist" aria-label="Filter applications" className="-mx-1 flex gap-1 overflow-x-auto px-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              type="button"
              aria-selected={tab === t.id}
              onClick={() => {
                setRows(null)
                setTab(t.id)
              }}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1.5 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/30",
                tab === t.id ? "border-lime/40 bg-lime/10 text-lime" : "border-hairline text-fg-muted hover:text-fg"
              )}
            >
              {t.label}
              {counts && <span className="ml-1.5 tabular-nums opacity-70">{counts[t.id] ?? 0}</span>}
            </button>
          ))}
        </div>
        <label className="relative md:w-72">
          <span className="sr-only">Search by name or email</span>
          <SearchIcon aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-muted" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name or email" className="pl-9" />
        </label>
      </div>

      {error && <p role="alert" className="text-sm text-danger">{error}</p>}

      {!rows ? (
        <div className="grid gap-2" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-16 rounded-xl" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <p className="panel rounded-2xl p-8 text-center text-fg-muted">Nothing here.</p>
      ) : (
        <ul className="panel divide-y divide-hairline overflow-hidden rounded-2xl">
          {rows.map((r) => {
            const waited = r.submitted_at && !r.decision ? hoursSince(r.submitted_at) : null
            return (
              <li key={r.id}>
                <Link
                  href={`/admin/candidates/${r.id}`}
                  className="flex items-center gap-4 px-5 py-4 outline-none hover:bg-white/[0.03] focus-visible:bg-white/[0.05]"
                >
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2 font-medium">
                      {r.name}
                      <DecisionBadge decision={r.decision} />
                      {r.verified_at && <Badge variant="accent">Verified</Badge>}
                    </p>
                    <p className="mt-0.5 truncate text-sm text-fg-muted">
                      {r.email}
                      {r.discipline && ` · ${r.discipline}`}
                      {r.experience && ` · ${r.experience} yrs`}
                    </p>
                  </div>
                  <div className="hidden shrink-0 text-right text-sm sm:block">
                    {waited !== null ? (
                      <span className={waited >= TARGET_HOURS ? "text-danger" : waited >= 48 ? "text-warn" : "text-fg-soft"}>
                        Waiting {waited < 1 ? "<1" : waited}h
                      </span>
                    ) : r.submitted_at ? (
                      <span className="text-fg-muted">Submitted {when(r.submitted_at)}</span>
                    ) : (
                      <span className="text-fg-muted">At “{r.last_step ?? "sign-up"}” · {when(r.created_at)}</span>
                    )}
                  </div>
                  <ChevronRightIcon aria-hidden className="size-4 shrink-0 text-fg-muted" />
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
