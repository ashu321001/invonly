"use client"

import * as React from "react"
import Link from "next/link"
import { KanbanSquareIcon, MailIcon, PhoneIcon } from "lucide-react"
import { Avatar } from "@/components/brand/profile-card"
import { Button } from "@/components/ui/button"
import { formatAgo } from "@/lib/format"
import { useRecruiterStore } from "@/lib/store/recruiter"
import { saveUnlockProgress } from "@/app/_actions/recruit"
import { cn } from "@/lib/utils"
import type { PipelineStage } from "@/types/recruiter"
import { STAGES, stageInfo } from "./pipeline-controls"
import { useRecruiterNow } from "./recruiter-frame"
import { usePool } from "./use-pool"

export function UnlockedView() {
  const now = useRecruiterNow()
  const pool = usePool(now)
  const { unlocks, pipeline, setStage: setStageLocal, live } = useRecruiterStore()
  const setStage = (id: string, stage: PipelineStage) => {
    setStageLocal(id, stage)
    if (live) void saveUnlockProgress(id, { stage })
  }
  const [filter, setFilter] = React.useState<PipelineStage | "all">("all")

  const rows = unlocks
    .map((u) => ({ u, c: pool.find((p) => p.id === u.candidateId), entry: pipeline[u.candidateId] }))
    .filter((r) => r.c)
  const counts = Object.fromEntries(STAGES.map((s) => [s, rows.filter((r) => (r.entry?.stage ?? "contacted") === s).length])) as Record<PipelineStage, number>
  const shown = filter === "all" ? rows : rows.filter((r) => (r.entry?.stage ?? "contacted") === filter)

  return (
    <div className="grid gap-8">
      <header>
        <p className="text-sm font-semibold text-lime">Unlocked</p>
        <h1 className="mt-2 font-display text-h1">Your pipeline.</h1>
        <p className="mt-2 max-w-prose text-fg-soft">Everyone your team has unlocked, with contact details and private notes.</p>
      </header>

      <div role="group" aria-label="Filter by stage" className="flex flex-wrap gap-2">
        {(["all", ...STAGES] as const).map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={filter === s}
            onClick={() => setFilter(s)}
            className={cn(
              "inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-sm outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/30",
              filter === s ? "border-lime/60 bg-lime/10 text-lime" : "border-hairline bg-surface text-fg-soft hover:border-hairline-strong"
            )}
          >
            {s === "all" ? "All" : stageInfo[s].label}
            <span className="tabular-nums text-fg-muted">{s === "all" ? rows.length : counts[s]}</span>
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <div className="panel rounded-2xl border-dashed px-6 py-12 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-lime/10">
            <KanbanSquareIcon aria-hidden className="size-5 text-lime" />
          </span>
          <p className="mt-4 font-display text-h3">No one unlocked yet.</p>
          <p className="mx-auto mt-2 max-w-sm text-fg-muted">Find someone who fits, then unlock their contact details.</p>
          <Button asChild className="mt-5">
            <Link href="/r/search">Go to search</Link>
          </Button>
        </div>
      ) : (
        <ul className="grid gap-3">
          {shown.map(({ u, c, entry }) => {
            const stage = entry?.stage ?? "contacted"
            return (
              <li key={u.id} className="panel grid gap-4 rounded-2xl p-5 md:grid-cols-[1fr_auto] md:items-center">
                <div className="flex min-w-0 items-start gap-3">
                  <Avatar name={c!.name} className="size-11 text-sm" />
                  <div className="min-w-0">
                    <Link href={`/r/candidates/${c!.id}`} className="font-semibold outline-none hover:underline focus-visible:underline">
                      {c!.name}
                    </Link>
                    <p className="truncate text-sm text-fg-soft">
                      {c!.profile.employment.title} at {c!.profile.employment.company}
                    </p>
                    <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-fg-muted">
                      <a href={`mailto:${c!.contact.email}`} className="inline-flex items-center gap-1 hover:text-fg">
                        <MailIcon aria-hidden className="size-3.5" /> {c!.contact.email}
                      </a>
                      <span className="inline-flex items-center gap-1">
                        <PhoneIcon aria-hidden className="size-3.5" /> {c!.contact.phone}
                      </span>
                    </p>
                    {entry?.note && <p className="mt-2 line-clamp-2 text-sm text-fg-soft">“{entry.note}”</p>}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 md:justify-end">
                  <span className="text-xs text-fg-muted">Unlocked {formatAgo(u.at, now)}</span>
                  <label className="sr-only" htmlFor={`stage-${u.id}`}>
                    Stage for {c!.name}
                  </label>
                  <select
                    id={`stage-${u.id}`}
                    value={stage}
                    onChange={(e) => setStage(c!.id, e.target.value as PipelineStage)}
                    className={cn("h-9 rounded-full border px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/30", stageInfo[stage].tone)}
                  >
                    {STAGES.map((s) => (
                      <option key={s} value={s} className="bg-elevated text-fg">
                        {stageInfo[s].label}
                      </option>
                    ))}
                  </select>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
