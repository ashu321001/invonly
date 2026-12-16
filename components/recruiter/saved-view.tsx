"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { BookmarkIcon, Trash2Icon } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { formatDate } from "@/lib/format"
import { functionLabels } from "@/lib/format-labels"
import { searchPool } from "@/lib/recruiter"
import { ME_RECRUITER, useRecruiterStore } from "@/lib/store/recruiter"
import type { RecruiterFilters } from "@/types/recruiter"
import { useRecruiterNow } from "./recruiter-frame"
import { usePool } from "./use-pool"

function summary(f: RecruiterFilters) {
  const parts = [
    f.query && `“${f.query}”`,
    f.functions.map((x) => functionLabels[x]).join(", "),
    f.skills.length ? f.skills.slice(0, 3).join(", ") : "",
    f.locations.length ? f.locations.join(", ") : "Anywhere",
    `${f.experience.min}–${f.experience.max === 30 ? "30+" : f.experience.max} yrs`,
    f.budgetMax !== undefined ? `up to ₹${f.budgetMax} L` : "",
  ]
  return parts.filter(Boolean).join(" · ")
}

export function SavedView() {
  const router = useRouter()
  const now = useRecruiterNow()
  const pool = usePool(now)
  const { saved, company, setFilters, markSeen, removeSaved } = useRecruiterStore()

  const rows = React.useMemo(
    () =>
      saved.map((s) => {
        const ids = searchPool(pool, s.filters, company!, now, ME_RECRUITER).results.map((r) => r.record.id)
        return { s, ids, fresh: ids.filter((id) => !s.seenIds.includes(id)).length }
      }),
    [saved, pool, company, now]
  )

  return (
    <div className="grid gap-8">
      <header>
        <p className="text-sm font-semibold text-lime">Saved searches</p>
        <h1 className="mt-2 font-display text-h1">Come back to what you’re hiring for.</h1>
        <p className="mt-2 max-w-prose text-fg-soft">New people join every week. We count who’s new since you last looked.</p>
      </header>

      {rows.length === 0 ? (
        <div className="panel rounded-2xl border-dashed px-6 py-12 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-lime/10">
            <BookmarkIcon aria-hidden className="size-5 text-lime" />
          </span>
          <p className="mt-4 font-display text-h3">No saved searches yet.</p>
          <p className="mx-auto mt-2 max-w-sm text-fg-muted">Set up a search, then choose Save search.</p>
          <Button asChild className="mt-5">
            <Link href="/r/search">Go to search</Link>
          </Button>
        </div>
      ) : (
        <ul className="grid gap-3">
          {rows.map(({ s, ids, fresh }) => (
            <li key={s.id} className="panel flex flex-wrap items-center gap-4 rounded-2xl p-5">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-xl tracking-[-0.03em]">{s.label}</h2>
                  {fresh > 0 && (
                    <span className="rounded-full bg-lime px-2 py-0.5 text-xs font-semibold text-on-lime">{fresh} new</span>
                  )}
                </div>
                <p className="mt-1 truncate text-sm text-fg-muted">{summary(s.filters)}</p>
                <p className="mt-1 text-xs text-fg-muted">
                  {ids.length} {ids.length === 1 ? "match" : "matches"} · saved {formatDate(s.savedAt)}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => {
                    setFilters(s.filters)
                    markSeen(s.id, ids)
                    router.push("/r/search")
                  }}
                >
                  Open
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Delete ${s.label}`}
                  onClick={() => {
                    removeSaved(s.id)
                    toast(`Deleted “${s.label}”.`)
                  }}
                >
                  <Trash2Icon />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
