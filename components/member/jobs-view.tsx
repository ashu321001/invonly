"use client"

import * as React from "react"
import Link from "next/link"
import { BookmarkIcon, BookmarkCheckIcon, BriefcaseBusinessIcon, CheckIcon, ThumbsDownIcon, UndoIcon } from "lucide-react"
import { toast } from "sonner"
import { ChoiceCards } from "@/components/brand/choice-card"
import { JobCard } from "@/components/jobs/job-card"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { jobsForMe, reactToJob, withdrawApplication, type JobsForMe } from "@/app/_actions/jobs"
import { formatAgo } from "@/lib/format"
import { applicationStatusLabels, matchJob, progressSteps } from "@/lib/jobs"
import { useOnboardingStore } from "@/lib/store/onboarding"
import { cn } from "@/lib/utils"
import type { Job, MyApplication } from "@/types/job"
import { MemberHeading, useMemberNow } from "./member-frame"

type Tab = "for-you" | "saved" | "applied"

const notForMe = [
  { value: "pay", label: "Pay is too low" },
  { value: "location", label: "Wrong location" },
  { value: "role", label: "Not the role I want" },
  { value: "company", label: "Not the company for me" },
  { value: "seniority", label: "Wrong level" },
  { value: "other", label: "Something else" },
] as const

function useJobs() {
  const [state, setState] = React.useState<{ data?: JobsForMe; error?: string; loading: boolean }>({ loading: true })
  React.useEffect(() => {
    let gone = false
    jobsForMe()
      .then((res) => !gone && setState(res.ok ? { data: res, loading: false } : { error: res.error, loading: false }))
      .catch(() => !gone && setState({ error: "Something went wrong. Please refresh.", loading: false }))
    return () => {
      gone = true
    }
  }, [])
  return { ...state, setData: (fn: (d: JobsForMe) => JobsForMe) => setState((s) => (s.data ? { ...s, data: fn(s.data) } : s)) }
}

export function MemberJobsView({ initialTab = "for-you" }: { initialTab?: Tab }) {
  const [tab, setTab] = React.useState<Tab>(initialTab)
  const { data, error, loading, setData } = useJobs()
  const profile = useOnboardingStore()
  const now = useMemberNow()
  const [dismissing, setDismissing] = React.useState<Job | null>(null)

  const header = (
    <MemberHeading eyebrow="Jobs" title={tab === "applied" ? "Your applications." : "Roles that fit you."}>
      <p>Matched on your field, pay floor and locations. Applying shares your profile and contact details with that company only.</p>
    </MemberHeading>
  )

  if (loading)
    return (
      <div className="grid gap-6">
        {header}
        <Skeleton className="h-40 rounded-2xl" />
      </div>
    )
  if (error || !data)
    return (
      <div className="grid gap-6">
        {header}
        <p className="panel rounded-2xl p-6 text-fg-muted">{error?.includes("sign-in") ? "Jobs show here when you’re signed in on invonly.in." : error}</p>
      </div>
    )

  const appliedIds = new Set(data.applications.filter((a) => a.status !== "withdrawn").map((a) => a.job.id))
  const scored = data.jobs
    .map((job) => ({ job, m: matchJob(job, profile) }))
    .filter(({ job, m }) => !m.blocked && !appliedIds.has(job.id) && data.reactions[job.id] !== "dismissed")
  const forYou = scored.filter(({ m }) => m.fit).sort((a, b) => b.m.score - a.m.score)
  const others = scored.filter(({ m }) => !m.fit)
  const saved = data.jobs.filter((j) => data.reactions[j.id] === "saved" && !appliedIds.has(j.id))
  const counts = { "for-you": forYou.length, saved: saved.length, applied: data.applications.filter((a) => a.status !== "withdrawn").length }

  async function react(job: Job, kind: "saved" | "dismissed" | null, reason?: (typeof notForMe)[number]["value"]) {
    const before = data!.reactions[job.id]
    setData((d) => {
      const reactions = { ...d.reactions }
      if (kind) reactions[job.id] = kind
      else delete reactions[job.id]
      return { ...d, reactions }
    })
    const res = await reactToJob(job.id, kind, reason)
    if (!res.ok) {
      setData((d) => ({ ...d, reactions: { ...d.reactions, ...(before ? { [job.id]: before } : {}) } }))
      return toast(res.error)
    }
    if (kind === "dismissed") toast("Hidden. We’ll use that to show you better roles.", { action: { label: "Undo", onClick: () => void react(job, null) } })
  }

  async function withdraw(a: MyApplication) {
    const res = await withdrawApplication(a.id)
    if (!res.ok) return toast(res.error)
    setData((d) => ({ ...d, applications: d.applications.map((x) => (x.id === a.id ? { ...x, status: "withdrawn" } : x)) }))
    toast("Application withdrawn.")
  }

  const card = (job: Job, reasons?: string[]) => {
    const isSaved = data.reactions[job.id] === "saved"
    return (
      <li key={job.id} className="grid gap-2">
        <JobCard
          job={job}
          aside={
            <div className="flex gap-1">
              <Button size="sm" variant="ghost" aria-label={isSaved ? `Unsave ${job.title}` : `Save ${job.title}`} onClick={() => void react(job, isSaved ? null : "saved")}>
                {isSaved ? <BookmarkCheckIcon className="text-lime" /> : <BookmarkIcon />}
                {isSaved ? "Saved" : "Save"}
              </Button>
              <Button size="sm" variant="ghost" aria-label={`Not for me: ${job.title}`} onClick={() => setDismissing(job)}>
                <ThumbsDownIcon /> Not for me
              </Button>
            </div>
          }
        />
        {reasons && reasons.length > 0 && <p className="px-1 text-sm text-positive">✓ {reasons.slice(0, 3).join(" · ")}</p>}
      </li>
    )
  }

  return (
    <div className="grid gap-7">
      {header}
      {!data.accepted && (
        <p className="rounded-2xl border border-warn/30 bg-warn/10 p-4 text-sm text-warn">
          Your profile is in review. You can apply now; companies see your applications once we accept you.
        </p>
      )}
      <div role="tablist" aria-label="Jobs" className="flex flex-wrap gap-2">
        {(
          [
            ["for-you", "For you"],
            ["saved", "Saved"],
            ["applied", "Applied"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            role="tab"
            type="button"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            className={cn(
              "inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-sm outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/30",
              tab === k ? "border-lime/60 bg-lime/10 text-lime" : "border-hairline bg-surface text-fg-soft hover:border-hairline-strong"
            )}
          >
            {label} <span className="tabular-nums text-fg-muted">{counts[k]}</span>
          </button>
        ))}
      </div>

      {tab === "for-you" &&
        (data.jobs.length === 0 ? (
          <Empty title="No jobs posted yet." text="We’re onboarding hiring teams now. We’ll email you when a role matches what you want." />
        ) : (
          <>
            {forYou.length === 0 ? (
              <Empty title="Nothing that fits all your preferences yet." text="New roles arrive every week. Check your pay floor and locations if you’d like to see more." />
            ) : (
              <ul className="grid gap-4 md:grid-cols-2">{forYou.map(({ job, m }) => card(job, m.reasons))}</ul>
            )}
            {others.length > 0 && (
              <details className="group">
                <summary className="cursor-pointer text-sm text-fg-muted hover:text-fg">
                  {others.length} other {others.length === 1 ? "role" : "roles"} outside your preferences
                </summary>
                <ul className="mt-4 grid gap-4 md:grid-cols-2">
                  {others.map(({ job, m }) => (
                    <li key={job.id} className="grid gap-2">
                      <JobCard job={job} />
                      <p className="px-1 text-sm text-warn">! {m.gaps.join(" · ")}</p>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </>
        ))}

      {tab === "saved" &&
        (saved.length === 0 ? (
          <Empty title="Nothing saved." text="Tap Save on any role to keep it here." />
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">{saved.map((j) => card(j))}</ul>
        ))}

      {tab === "applied" &&
        (counts.applied === 0 ? (
          <Empty title="No applications yet." text="Open a role and tap Apply. Track every stage here." />
        ) : (
          <ul className="grid gap-3">
            {data.applications
              .filter((a) => a.status !== "withdrawn")
              .map((a) => (
                <Application key={a.id} a={a} now={now} onWithdraw={() => void withdraw(a)} />
              ))}
          </ul>
        ))}

      <Dialog open={!!dismissing} onOpenChange={(o) => !o && setDismissing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-display text-h3">Not for you?</DialogTitle>
            <DialogDescription>Tell us why and we’ll show you better roles. The company doesn’t see this.</DialogDescription>
          </DialogHeader>
          <ChoiceCards
            type="single"
            layout="chips"
            aria-label="Why not"
            options={notForMe.map((r) => ({ value: r.value, label: r.label }))}
            onValueChange={(v) => {
              if (!v || !dismissing) return
              void react(dismissing, "dismissed", v as (typeof notForMe)[number]["value"])
              setDismissing(null)
            }}
          />
          <DialogFooter>
            <Button variant="ghost" onClick={() => setDismissing(null)}>
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function Application({ a, now, onWithdraw }: { a: MyApplication; now: Date; onWithdraw: () => void }) {
  const closedOut = a.status === "not_selected" || a.status === "hired"
  const step = progressSteps.indexOf(a.status)
  return (
    <li className="panel grid gap-4 rounded-2xl p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-fg-muted">{a.job.companyName}</p>
          <Link href={`/jobs/${a.job.slug}`} className="font-display text-xl tracking-[-0.03em] underline-offset-4 hover:underline">
            {a.job.title}
          </Link>
          <p className="mt-1 text-xs text-fg-muted">
            Applied {formatAgo(a.createdAt, now)}
            {!a.visible && " · reaches the company once you’re accepted"}
          </p>
        </div>
        <span
          className={cn(
            "rounded-full border px-2.5 py-1 text-xs font-medium",
            a.status === "hired" || a.status === "offer"
              ? "border-positive/30 bg-positive/10 text-positive"
              : a.status === "not_selected"
                ? "border-hairline-strong text-fg-muted"
                : "border-lime/30 bg-lime/10 text-lime"
          )}
        >
          {applicationStatusLabels[a.status]}
        </span>
      </div>
      {!closedOut && (
        <ol className="grid grid-cols-5 gap-1.5" aria-label="Progress">
          {progressSteps.map((s, i) => (
            <li key={s} className="grid gap-1">
              <span className={cn("h-1.5 rounded-full", i <= step ? "bg-lime" : "bg-white/[0.08]")} />
              <span className={cn("text-[0.6875rem]", i <= step ? "text-fg-soft" : "text-fg-muted")}>
                {i <= step && <CheckIcon aria-hidden className="mr-0.5 inline size-3" />}
                {applicationStatusLabels[s]}
              </span>
            </li>
          ))}
        </ol>
      )}
      {!closedOut && (
        <Button size="sm" variant="ghost" className="w-fit" onClick={onWithdraw}>
          <UndoIcon /> Withdraw
        </Button>
      )}
    </li>
  )
}

function Empty({ title, text }: { title: string; text: string }) {
  return (
    <div className="panel rounded-2xl border-dashed px-6 py-10 text-center">
      <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-lime/10">
        <BriefcaseBusinessIcon aria-hidden className="size-5 text-lime" />
      </span>
      <p className="mt-4 font-display text-h3">{title}</p>
      <p className="mx-auto mt-2 max-w-sm text-fg-muted">{text}</p>
    </div>
  )
}
