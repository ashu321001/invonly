"use client"

import * as React from "react"
import Link from "next/link"
import { CheckCircle2Icon, CopyIcon, LockIcon, Share2Icon, ShieldCheckIcon } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { applyState, applyToJob, countJobView } from "@/app/_actions/jobs"
import { applicationStatusLabels } from "@/lib/jobs"
import { rememberJob } from "@/lib/pending-job"
import type { ApplicationStatus } from "@/types/job"

type State = Awaited<ReturnType<typeof applyState>>
type JobBrief = { id: string; slug: string; title: string; companyName: string; open: boolean; expiresAt: string }

/** The apply panel on a public job page: what this visitor can do next */
export function ApplyBox({ job }: { job: JobBrief }) {
  const [state, setState] = React.useState<State | null>(null)
  const [message, setMessage] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const [applied, setApplied] = React.useState<{ status: ApplicationStatus; visible: boolean } | null>(null)

  React.useEffect(() => {
    let cancelled = false
    const key = `io_viewed_${job.id}`
    try {
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, "1")
        void countJobView(job.id)
      }
    } catch {}
    applyState(job.id)
      .then((s) => !cancelled && setState(s))
      .catch(() => !cancelled && setState({ kind: "signed-out" }))
    return () => {
      cancelled = true
    }
  }, [job.id])

  async function apply() {
    if (busy) return
    setBusy(true)
    const res = await applyToJob(job.id, message)
    setBusy(false)
    if (!res.ok) return toast(res.error)
    setApplied({ status: "applied", visible: res.visible })
    toast.success(res.already ? "You’d already applied to this job." : "Application sent.")
  }

  const share = (
    <div className="mt-4 flex gap-2 border-t border-hairline pt-4">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          void navigator.clipboard?.writeText(window.location.href)
          toast("Link copied.")
        }}
      >
        <CopyIcon /> Copy link
      </Button>
      <Button asChild variant="ghost" size="sm">
        <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(typeof window === "undefined" ? "" : window.location.href)}`} target="_blank" rel="noreferrer">
          <Share2Icon /> Share
        </a>
      </Button>
    </div>
  )

  let body: React.ReactNode
  if (!job.open) {
    body = (
      <>
        <h2 className="font-display text-h3">This job has closed.</h2>
        <p className="mt-2 text-sm text-fg-muted">It’s no longer taking applications.</p>
        <Button asChild className="mt-5 w-full">
          <Link href="/jobs">See open jobs</Link>
        </Button>
      </>
    )
  } else if (!state) {
    body = (
      <div className="grid gap-3" aria-busy="true">
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-11 w-full rounded-full" />
      </div>
    )
  } else if (state.kind === "recruiter") {
    body = (
      <>
        <h2 className="font-display text-h3">You’re signed in as a recruiter.</h2>
        <p className="mt-2 text-sm text-fg-muted">Members apply here. Manage your own jobs from your dashboard.</p>
        <Button asChild variant="outline" className="mt-5 w-full">
          <Link href="/r/jobs">Your jobs</Link>
        </Button>
      </>
    )
  } else if (state.kind === "signed-out") {
    body = (
      <>
        <h2 className="font-display text-h3">Apply with InvOnly</h2>
        <p className="mt-2 text-sm leading-relaxed text-fg-muted">
          Create your profile in about 2 minutes and your application goes with it. Your phone number stays private, and
          you’ll never get spam calls.
        </p>
        <Button asChild size="lg" className="mt-5 w-full">
          <Link href="/join" onClick={() => rememberJob(job.slug)}>
            Apply in 2 minutes
          </Link>
        </Button>
        <p className="mt-3 text-center text-sm text-fg-muted">
          Already a member?{" "}
          <Link href="/login" onClick={() => rememberJob(job.slug)} className="text-lime underline underline-offset-4">
            Sign in to apply
          </Link>
        </p>
      </>
    )
  } else {
    const existing = applied ?? (state.application ? { status: state.application.status, visible: state.accepted } : null)
    body = existing ? (
      <>
        <p className="inline-flex items-center gap-2 font-display text-h3">
          <CheckCircle2Icon aria-hidden className="size-6 text-positive" /> Applied
        </p>
        <p className="mt-2 text-sm text-fg-muted">
          Status: {applicationStatusLabels[existing.status]}.{" "}
          {existing.visible ? "The recruiter can see your profile and contact details." : "The recruiter sees it once we accept your profile."}
        </p>
        <Button asChild variant="outline" className="mt-5 w-full">
          <Link href="/applications">Track your applications</Link>
        </Button>
      </>
    ) : (
      <>
        <h2 className="font-display text-h3">Apply in one tap</h2>
        <p className="mt-2 text-sm leading-relaxed text-fg-muted">
          {job.companyName} gets your InvOnly profile, email and phone number. Nobody else does.
        </p>
        {!state.accepted && (
          <p className="mt-3 rounded-xl border border-warn/30 bg-warn/10 p-3 text-sm text-warn">
            {state.submitted
              ? "Your profile is still in review. You can apply now; the recruiter sees it the moment we accept you."
              : "Finish your profile so we can review it. You can apply now; it reaches the recruiter once you’re accepted."}
          </p>
        )}
        <Textarea
          className="mt-4"
          rows={3}
          maxLength={600}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Optional: a line on why this role (600 characters)"
          aria-label="Message to the recruiter (optional)"
        />
        <Button size="lg" className="mt-3 w-full" disabled={busy} onClick={apply}>
          {busy ? "Sending…" : "Apply now"}
        </Button>
        {!state.submitted && (
          <Button asChild variant="ghost" className="mt-2 w-full">
            <Link href="/onboarding/work">Finish my profile</Link>
          </Button>
        )}
      </>
    )
  }

  return (
    <section className="panel rounded-[22px] p-6" aria-label="Apply">
      {body}
      <ul className="mt-5 grid gap-1.5 text-xs text-fg-muted">
        <li className="flex items-center gap-1.5">
          <ShieldCheckIcon aria-hidden className="size-3.5 text-positive" /> Posted by a verified recruiter
        </li>
        <li className="flex items-center gap-1.5">
          <LockIcon aria-hidden className="size-3.5 text-positive" /> Free for candidates, always
        </li>
      </ul>
      {share}
    </section>
  )
}
