"use client"

import * as React from "react"
import Link from "next/link"
import { useParams, useSearchParams } from "next/navigation"
import {
  ArrowLeftIcon,
  BriefcaseBusinessIcon,
  CopyIcon,
  EyeIcon,
  FileDownIcon,
  Share2Icon,
  MailIcon,
  PencilIcon,
  PhoneIcon,
  PlusIcon,
  UsersIcon,
} from "lucide-react"
import { toast } from "sonner"
import { Avatar } from "@/components/brand/profile-card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { getMyJob, jobApplicants, myJobs, setJobStatus, updateApplication, type Applicant } from "@/app/_actions/jobs"
import { candidateCvLink } from "@/app/_actions/recruit"
import { formatAgo } from "@/lib/format"
import { functionLabels } from "@/lib/format-labels"
import { applicationStatusLabels, daysLeft, isExpired, jobExperience, jobPay, jobPlace, recruiterStages } from "@/lib/jobs"
import { useAccountStore } from "@/lib/store/account"
import { cn } from "@/lib/utils"
import type { ApplicationStatus, Job, MyJob } from "@/types/job"
import { JobForm } from "./job-form"

const NOT_LIVE = "Job posting works once you’re signed in on invonly.in."

/** Load once per key (and again on reload); keeps showing old data while reloading */
function useLoad<T>(key: string, load: () => Promise<({ ok: true } & T) | { ok: false; error: string }>) {
  const [state, setState] = React.useState<{ key?: string; data?: T; error?: string }>({})
  const [tick, setTick] = React.useState(0)
  React.useEffect(() => {
    let gone = false
    load()
      .then((res) => !gone && setState(res.ok ? { key, data: res } : { key, error: res.error }))
      .catch(() => !gone && setState({ key, error: "Something went wrong. Please refresh." }))
    return () => {
      gone = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, tick])
  return { data: state.data, error: state.error, loading: state.key !== key, reload: () => setTick((t) => t + 1) }
}

function Loading() {
  return (
    <div className="grid gap-4" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-10 w-2/3" />
      <Skeleton className="mt-4 h-32 rounded-2xl" />
    </div>
  )
}

function Problem({ text }: { text: string }) {
  return (
    <div className="panel mx-auto max-w-lg rounded-2xl px-6 py-10 text-center">
      <p className="font-display text-h3">{text.includes("signed in") || text.includes("sign-in") ? "Jobs are a live-site feature." : "That didn’t load."}</p>
      <p className="mt-2 text-fg-muted">{text.includes("sign-in") ? NOT_LIVE : text}</p>
    </div>
  )
}

function statusOf(job: Pick<Job, "status" | "expiresAt">, now: Date) {
  if (job.status === "closed") return { label: "Closed", tone: "border-hairline-strong bg-white/[0.04] text-fg-muted" }
  if (isExpired(job, now)) return { label: "Expired", tone: "border-warn/30 bg-warn/10 text-warn" }
  return { label: `Live · ${daysLeft(job, now)} days left`, tone: "border-positive/30 bg-positive/10 text-positive" }
}

/* ---------------- List ---------------- */

export function RecruiterJobsView() {
  const { data, error, loading } = useLoad("mine", () => myJobs())
  const [now] = React.useState(() => new Date())
  if (loading) return <Loading />
  if (error || !data) return <Problem text={error ?? ""} />
  const jobs = data.jobs as MyJob[]
  const live = jobs.filter((j) => j.status === "live" && !isExpired(j, now))
  const rest = jobs.filter((j) => !live.includes(j))

  return (
    <div className="grid gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-lime">Jobs</p>
          <h1 className="mt-2 font-display text-h1">Your jobs.</h1>
          <p className="mt-2 max-w-prose text-fg-soft">
            Post free. Only reviewed InvOnly members can apply, and their contact details come with the application.
          </p>
        </div>
        <Button asChild size="lg">
          <Link href="/r/jobs/new">
            <PlusIcon /> Post a job
          </Link>
        </Button>
      </header>

      {jobs.length === 0 ? (
        <div className="panel rounded-2xl border-dashed px-6 py-12 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-lime/10">
            <BriefcaseBusinessIcon aria-hidden className="size-5 text-lime" />
          </span>
          <p className="mt-4 font-display text-h3">No jobs yet.</p>
          <p className="mx-auto mt-2 max-w-sm text-fg-muted">Post your first role in about 3 minutes. Members who match are told about it.</p>
          <Button asChild className="mt-6">
            <Link href="/r/jobs/new">
              <PlusIcon /> Post a job
            </Link>
          </Button>
        </div>
      ) : (
        <>
          <JobList title={`Live (${live.length})`} jobs={live} now={now} />
          {rest.length > 0 && <JobList title={`Closed or expired (${rest.length})`} jobs={rest} now={now} />}
        </>
      )}
    </div>
  )
}

function JobList({ title, jobs, now }: { title: string; jobs: MyJob[]; now: Date }) {
  if (!jobs.length) return null
  return (
    <section className="grid gap-3" aria-label={title}>
      <h2 className="text-sm font-semibold text-fg-muted">{title}</h2>
      <ul className="grid gap-3">
        {jobs.map((j) => {
          const s = statusOf(j, now)
          return (
            <li key={j.id}>
              <Link
                href={`/r/jobs/${j.id}`}
                className="panel flex flex-col gap-3 rounded-2xl p-5 outline-none transition-colors hover:border-hairline-strong focus-visible:ring-3 focus-visible:ring-ring/30 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate font-display text-xl tracking-[-0.03em]">{j.title}</p>
                  <p className="mt-1 text-sm text-fg-muted">
                    {j.companyName} · {jobPlace(j)} · {jobPay(j)}
                  </p>
                  <span className={cn("mt-2 inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium", s.tone)}>{s.label}</span>
                </div>
                <div className="flex shrink-0 gap-5 text-sm">
                  <span className="grid text-center">
                    <span className="font-display text-2xl tabular-nums">{j.applicants}</span>
                    <span className="text-fg-muted">applicants</span>
                  </span>
                  {j.newApplicants > 0 && (
                    <span className="grid text-center text-lime">
                      <span className="font-display text-2xl tabular-nums">{j.newApplicants}</span>
                      <span>new</span>
                    </span>
                  )}
                  <span className="grid text-center">
                    <span className="font-display text-2xl tabular-nums">{j.views}</span>
                    <span className="text-fg-muted">views</span>
                  </span>
                </div>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/* ---------------- Post and edit ---------------- */

export function NewJobView() {
  const isAdmin = useAccountStore((s) => s.me?.isAdmin ?? false)
  const signedIn = useAccountStore((s) => s.me?.mode === "live" && s.me.signedIn)
  return (
    <div className="grid gap-8">
      <BackToJobs />
      <header>
        <p className="text-sm font-semibold text-lime">Post a job</p>
        <h1 className="mt-2 font-display text-h1">What are you hiring for?</h1>
        <p className="mt-2 max-w-prose text-fg-soft">It goes live straight away, on InvOnly and on Google for Jobs. Members whose preferences match are told.</p>
      </header>
      {signedIn ? <JobForm admin={isAdmin} /> : <Problem text="This needs sign-in" />}
    </div>
  )
}

export function EditJobView() {
  const { id } = useParams<{ id: string }>()
  const isAdmin = useAccountStore((s) => s.me?.isAdmin ?? false)
  const { data, error, loading } = useLoad(id, () => getMyJob(id))
  if (loading) return <Loading />
  if (error || !data) return <Problem text={error ?? ""} />
  return (
    <div className="grid gap-8">
      <BackToJobs href={`/r/jobs/${id}`} label="Back to the job" />
      <h1 className="font-display text-h1">Edit job</h1>
      <JobForm job={data.job} admin={isAdmin} />
    </div>
  )
}

function BackToJobs({ href = "/r/jobs", label = "All jobs" }: { href?: string; label?: string }) {
  return (
    <Link href={href} className="inline-flex w-fit items-center gap-1.5 rounded-md text-sm text-fg-muted outline-none hover:text-fg focus-visible:ring-3 focus-visible:ring-ring/30">
      <ArrowLeftIcon aria-hidden className="size-4" /> {label}
    </Link>
  )
}

/* ---------------- One job and its applicants ---------------- */

export function RecruiterJobView() {
  const { id } = useParams<{ id: string }>()
  const fresh = useSearchParams().get("new") === "1"
  const job = useLoad(id, () => getMyJob(id))
  const apps = useLoad(id, () => jobApplicants(id))
  const [busy, setBusy] = React.useState(false)
  const [now] = React.useState(() => new Date())

  if (job.loading) return <Loading />
  if (job.error || !job.data) return <Problem text={job.error ?? ""} />
  const j = job.data.job
  const s = statusOf(j, now)
  const url = typeof window === "undefined" ? `/jobs/${j.slug}` : `${window.location.origin}/jobs/${j.slug}`
  const open = j.status === "live" && !isExpired(j, now)

  async function status(next: "live" | "closed") {
    setBusy(true)
    const res = await setJobStatus(j.id, next)
    setBusy(false)
    if (!res.ok) return toast(res.error)
    toast(next === "live" ? "Live again for 30 days." : "Job closed. It no longer takes applications.")
    job.reload()
  }

  return (
    <div className="grid gap-8">
      <BackToJobs />
      {fresh && (
        <p className="rounded-2xl border border-positive/30 bg-positive/10 px-4 py-3 text-sm text-positive">
          Your job is live. Share the link below on LinkedIn: anyone can read it, and members can apply in one tap.
        </p>
      )}
      <header className="grid gap-3">
        <span className={cn("inline-flex w-fit rounded-full border px-2.5 py-0.5 text-xs font-medium", s.tone)}>{s.label}</span>
        <h1 className="font-display text-h1">{j.title}</h1>
        <p className="text-fg-soft">
          {j.companyName}
          {j.confidential && <span className="text-fg-muted"> · shown as a confidential company</span>} · {jobPlace(j)} · {jobPay(j)} ·{" "}
          {jobExperience(j)} · {functionLabels[j.function]}
        </p>
        <p className="flex items-center gap-1.5 text-sm text-fg-muted">
          <EyeIcon aria-hidden className="size-4" /> {job.data.views} views
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              void navigator.clipboard?.writeText(url)
              toast("Link copied.")
            }}
          >
            <CopyIcon /> Copy link
          </Button>
          <Button asChild variant="outline" size="sm">
            <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`} target="_blank" rel="noreferrer">
              <Share2Icon /> Share on LinkedIn
            </a>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href={`/jobs/${j.slug}`} target="_blank">
              <EyeIcon /> View public page
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href={`/r/jobs/${j.id}/edit`}>
              <PencilIcon /> Edit
            </Link>
          </Button>
          {open ? (
            <Button variant="ghost" size="sm" disabled={busy} onClick={() => status("closed")}>
              Close job
            </Button>
          ) : (
            <Button size="sm" disabled={busy} onClick={() => status("live")}>
              {j.status === "closed" ? "Reopen for 30 days" : "Renew for 30 days"}
            </Button>
          )}
        </div>
      </header>

      <section className="grid gap-4" aria-labelledby="apps-h">
        <h2 id="apps-h" className="flex items-center gap-2 font-display text-h3">
          <UsersIcon aria-hidden className="size-5 text-lime" /> Applicants
        </h2>
        {apps.loading ? (
          <Skeleton className="h-32 rounded-2xl" />
        ) : apps.error || !apps.data ? (
          <p className="text-fg-muted">{apps.error}</p>
        ) : (
          <>
            {apps.data.held > 0 && (
              <p className="text-sm text-fg-muted">
                {apps.data.held} more {apps.data.held === 1 ? "person has" : "people have"} applied and {apps.data.held === 1 ? "is" : "are"} still in
                review. You’ll see them here, with an email, once we accept them.
              </p>
            )}
            {apps.data.applicants.length === 0 ? (
              <div className="panel rounded-2xl border-dashed px-6 py-10 text-center">
                <p className="font-display text-h3">No applicants yet.</p>
                <p className="mx-auto mt-2 max-w-sm text-fg-muted">Share the job on LinkedIn, or find people in Search and unlock them.</p>
                <Button asChild variant="outline" className="mt-5">
                  <Link href="/r/search">Search the pool</Link>
                </Button>
              </div>
            ) : (
              <ul className="grid gap-3">
                {apps.data.applicants.map((a) => (
                  <ApplicantCard key={a.id} a={a} />
                ))}
              </ul>
            )}
          </>
        )}
      </section>

      <section className="panel rounded-2xl p-5" aria-labelledby="desc-h">
        <h2 id="desc-h" className="font-semibold">
          The job post
        </h2>
        <p className="mt-3 whitespace-pre-line text-[0.9375rem] leading-relaxed text-fg-soft">{j.description}</p>
        {j.skills.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {j.skills.map((k) => (
              <li key={k} className="rounded-full border border-hairline-strong px-2.5 py-1 text-sm text-fg-soft">
                {k}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

function ApplicantCard({ a }: { a: Applicant }) {
  const [status, setStatus] = React.useState<ApplicationStatus>(a.status)
  const [note, setNote] = React.useState(a.note)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const p = a.record.profile
  const viewed = React.useRef(false)

  async function move(next: ApplicationStatus) {
    const before = status
    setStatus(next)
    const res = await updateApplication(a.id, { status: next as never })
    if (!res.ok) {
      setStatus(before)
      return toast(res.error)
    }
    if (["shortlisted", "interviewing", "offer", "hired", "not_selected"].includes(next)) toast(`${a.record.name.split(" ")[0]} has been told by email.`)
  }
  function markViewed() {
    if (viewed.current || status !== "applied") return
    viewed.current = true
    setStatus("viewed")
    void updateApplication(a.id, { status: "viewed" })
  }

  return (
    <li className="panel grid gap-4 rounded-2xl p-5" onPointerEnter={markViewed} onFocus={markViewed}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 gap-3">
          <Avatar name={a.record.name} className="size-11 shrink-0" />
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-2 font-semibold">
              <Link href={`/r/candidates/${a.record.id}`} className="underline-offset-4 hover:underline">
                {a.record.name}
              </Link>
              {status === "applied" && <span className="rounded-full bg-lime px-2 py-0.5 text-[0.6875rem] font-semibold text-on-lime">New</span>}
            </p>
            <p className="text-sm text-fg-soft">
              {p.employment.title}
              {p.employment.company && ` at ${p.employment.company}`} · {p.employment.totalYears ?? 0} yrs
            </p>
            <p className="text-xs text-fg-muted">Applied {formatAgo(a.createdAt, new Date())}</p>
          </div>
        </div>
        <Select value={status} onValueChange={(v) => void move(v as ApplicationStatus)}>
          <SelectTrigger className="w-full sm:w-44" aria-label={`Stage for ${a.record.name}`}>
            <SelectValue>{applicationStatusLabels[status]}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {recruiterStages.map((s) => (
              <SelectItem key={s} value={s}>
                {applicationStatusLabels[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {(a.fit.points.length > 0 || a.fit.gaps.length > 0) && (
        <ul className="grid gap-1 text-sm">
          {a.fit.points.map((x) => (
            <li key={x} className="text-positive">
              ✓ <span className="text-fg-soft">{x}</span>
            </li>
          ))}
          {a.fit.gaps.map((x) => (
            <li key={x} className="text-warn">
              ! <span className="text-fg-soft">{x}</span>
            </li>
          ))}
        </ul>
      )}
      {a.message && <p className="rounded-xl border border-hairline bg-white/[0.02] p-3 text-sm whitespace-pre-line text-fg-soft">“{a.message}”</p>}

      <div className="flex flex-wrap gap-2 text-sm">
        <a href={`mailto:${a.record.contact.email}`} className="inline-flex items-center gap-1.5 rounded-full border border-hairline-strong px-3 py-1.5 hover:bg-white/[0.04]">
          <MailIcon aria-hidden className="size-4 text-lime" /> {a.record.contact.email}
        </a>
        {a.record.contact.phone && (
          <a href={`tel:${a.record.contact.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-1.5 rounded-full border border-hairline-strong px-3 py-1.5 hover:bg-white/[0.04]">
            <PhoneIcon aria-hidden className="size-4 text-lime" /> {a.record.contact.phone}
          </a>
        )}
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-full border border-hairline-strong px-3 py-1.5 hover:bg-white/[0.04]"
          onClick={async () => {
            const res = await candidateCvLink(a.record.id)
            if (res.ok) window.open(res.url, "_blank", "noopener")
            else toast(res.error)
          }}
        >
          <FileDownIcon aria-hidden className="size-4 text-lime" /> CV
        </button>
      </div>

      <Textarea
        aria-label={`Private note about ${a.record.name}`}
        rows={2}
        value={note}
        maxLength={2000}
        placeholder="Private note (your team only)"
        onChange={(e) => {
          const v = e.target.value
          setNote(v)
          clearTimeout(timer.current)
          timer.current = setTimeout(() => void updateApplication(a.id, { note: v }), 700)
        }}
      />
    </li>
  )
}
