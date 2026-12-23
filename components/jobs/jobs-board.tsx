"use client"

import * as React from "react"
import { SearchIcon } from "lucide-react"
import { Input } from "@/components/ui/input"
import { functionLabels } from "@/lib/format-labels"
import { cn } from "@/lib/utils"
import type { Job } from "@/types/job"
import type { JobFunction } from "@/types/profile"
import { JobCard } from "./job-card"

/** The public job list, filtered in the browser */
export function JobsBoard({ jobs }: { jobs: Job[] }) {
  const [q, setQ] = React.useState("")
  const [field, setField] = React.useState<JobFunction | "all">("all")
  const [remote, setRemote] = React.useState(false)
  const fields = Array.from(new Set(jobs.map((j) => j.function)))
  const words = q.toLowerCase().split(/\s+/).filter(Boolean)
  const shown = jobs.filter((j) => {
    if (field !== "all" && j.function !== field) return false
    if (remote && j.workMode !== "remote") return false
    const hay = [j.title, j.companyName, j.locations.join(" "), j.skills.join(" "), functionLabels[j.function]].join(" ").toLowerCase()
    return words.every((w) => hay.includes(w))
  })
  const chip = (active: boolean) =>
    cn(
      "inline-flex h-9 items-center rounded-full border px-3.5 text-sm outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/30",
      active ? "border-lime/60 bg-lime/10 text-lime" : "border-hairline bg-surface text-fg-soft hover:border-hairline-strong"
    )

  if (jobs.length === 0) {
    return (
      <div className="panel mt-10 rounded-2xl border-dashed px-6 py-12 text-center">
        <p className="font-display text-h3">New roles are on their way.</p>
        <p className="mx-auto mt-2 max-w-md text-fg-muted">
          We’re onboarding hiring teams now. Apply to InvOnly and we’ll tell you the moment a role fits what you want.
        </p>
        <a href="/join" className="mt-6 inline-flex h-11 items-center rounded-full bg-lime px-5 font-semibold text-on-lime">
          Apply in 2 minutes
        </a>
      </div>
    )
  }

  return (
    <div className="mt-8 grid gap-6">
      <div className="grid gap-3">
        <div className="relative max-w-xl">
          <SearchIcon aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-fg-muted" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search title, company, skill or city" aria-label="Search jobs" className="pl-10" />
        </div>
        <div role="group" aria-label="Filter jobs" className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={field === "all"} className={chip(field === "all")} onClick={() => setField("all")}>
            All fields
          </button>
          {fields.map((f) => (
            <button key={f} type="button" aria-pressed={field === f} className={chip(field === f)} onClick={() => setField(f)}>
              {functionLabels[f]}
            </button>
          ))}
          <button type="button" aria-pressed={remote} className={chip(remote)} onClick={() => setRemote((r) => !r)}>
            Remote only
          </button>
        </div>
      </div>
      <p className="text-sm text-fg-muted" aria-live="polite">
        {shown.length} {shown.length === 1 ? "role" : "roles"}
      </p>
      <ul className="grid gap-3 md:grid-cols-2">
        {shown.map((j) => (
          <li key={j.id} className="grid">
            <JobCard job={j} />
          </li>
        ))}
      </ul>
    </div>
  )
}
