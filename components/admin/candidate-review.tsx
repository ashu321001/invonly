"use client"

import * as React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeftIcon, FileTextIcon, Loader2Icon, SparklesIcon } from "lucide-react"
import { toast } from "sonner"
import { adminAiReview, adminDecideCandidate, adminGetCandidate } from "@/app/_actions/admin"
import type { AiReview } from "@/lib/server/ai"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { DecisionBadge, hoursSince } from "./candidate-queue"

type Loaded = Extract<Awaited<ReturnType<typeof adminGetCandidate>>, { ok: true }>
type Decision = "accepted" | "waitlist" | "not_now"

const DECISIONS: { id: Decision; label: string; hint: string }[] = [
  { id: "accepted", label: "Approve", hint: "They join the pool and get a member number." },
  { id: "waitlist", label: "Waitlist", hint: "Close. Say what would change it." },
  { id: "not_now", label: "Decline", hint: "Not now. Be kind and specific." },
]

/** "preferencesUpdatedAt" -> "Preferences updated at" */
const human = (key: string) => {
  const s = key.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_-]/g, " ").toLowerCase()
  return s.charAt(0).toUpperCase() + s.slice(1)
}

function show(v: unknown): string {
  if (v === null || v === undefined || v === "") return "—"
  if (typeof v === "boolean") return v ? "Yes" : "No"
  if (Array.isArray(v)) return v.length ? v.map(show).join(", ") : "—"
  if (typeof v === "object") {
    const o = v as Record<string, unknown>
    if ("month" in o && "year" in o) return `${o.month}/${o.year}`
    if ("url" in o) return String(o.url)
    return Object.entries(o)
      .filter(([, x]) => x !== null && x !== undefined && x !== "")
      .map(([k, x]) => `${human(k)}: ${show(x)}`)
      .join(" · ")
  }
  return String(v)
}

function Section({ title, data }: { title: string; data: unknown }) {
  if (!data || typeof data !== "object") return null
  const entries = Object.entries(data as Record<string, unknown>)
  if (!entries.length) return null
  return (
    <section className="panel rounded-2xl p-5">
      <h2 className="font-semibold">{title}</h2>
      <dl className="mt-3 grid gap-x-6 gap-y-2.5 sm:grid-cols-[12rem_1fr]">
        {entries.map(([k, v]) => (
          <React.Fragment key={k}>
            <dt className="text-sm text-fg-muted">{human(k)}</dt>
            <dd className="text-sm break-words text-fg-soft">{show(v)}</dd>
          </React.Fragment>
        ))}
      </dl>
    </section>
  )
}

export function CandidateReview() {
  const { id } = useParams<{ id: string }>()
  const [data, setData] = React.useState<Loaded | null>(null)
  const [error, setError] = React.useState<string>()

  const load = React.useCallback(() => {
    adminGetCandidate(id)
      .then((r) => (r.ok ? setData(r) : setError(r.error)))
      .catch(() => setError("Couldn’t load this application."))
  }, [id])
  React.useEffect(load, [load])

  if (error) return <p role="alert" className="text-danger">{error}</p>
  if (!data) return <Skeleton className="h-64 rounded-2xl" />
  const { lead, profile, cvUrl } = data

  return (
    <div className="grid gap-8">
      <Link href="/admin" className="inline-flex w-fit items-center gap-1.5 text-sm text-fg-muted hover:text-fg">
        <ArrowLeftIcon aria-hidden className="size-4" /> Applications
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="flex flex-wrap items-center gap-3 font-display text-h1">
            {lead.name} <DecisionBadge decision={lead.decision} />
          </h1>
          <p className="mt-2 text-fg-muted">
            {lead.email}
            {lead.phone && ` · ${lead.phone}`}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {lead.verified_at ? (
              <Badge variant="accent">
                {lead.verification_kind === "college" ? "College" : "Work"} email verified · {lead.verified_email?.split("@")[1]}
              </Badge>
            ) : (
              <Badge variant="caution">Not verified</Badge>
            )}
            {lead.path === "invite" && <Badge>Invite {lead.invite_code}</Badge>}
            {lead.member_no && <Badge variant="positive">Member No. {String(lead.member_no).padStart(4, "0")}</Badge>}
            {lead.submitted_at && !lead.decision && <Badge>Waiting {hoursSince(lead.submitted_at)}h</Badge>}
            {!lead.submitted_at && <Badge variant="caution">Hasn’t submitted · at “{lead.last_step ?? "sign-up"}”</Badge>}
          </div>
        </div>
        {cvUrl && (
          <Button asChild variant="outline">
            <a href={cvUrl} target="_blank" rel="noreferrer">
              <FileTextIcon /> Open CV
            </a>
          </Button>
        )}
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_24rem]">
        <div className="grid gap-4">
          <Section
            title="Application"
            data={{ experience: lead.experience, discipline: lead.discipline, location: lead.location, source: lead.source }}
          />
          {profile ? (
            <>
              <Section title="Current job" data={profile.employment} />
              <Section title="Pay and notice" data={profile.pay} />
              <Section title="What they want" data={profile.preferences} />
              <Section title="Pay and timing wanted" data={profile.expectations} />
              <Section title="Education, skills and proof of work" data={profile.education} />
              <Section title="Privacy" data={profile.privacy} />
            </>
          ) : (
            <p className="panel rounded-2xl p-5 text-fg-muted">No profile answers yet.</p>
          )}
        </div>

        <div className="grid gap-4 lg:sticky lg:top-20">
          <AiPanel id={lead.id} initial={lead.ai_review} enabled={data.aiEnabled} />
          <DecisionPanel
            key={lead.decided_at ?? "open"}
            id={lead.id}
            current={lead.decision}
            note={lead.decision_note}
            decidedBy={lead.decided_by}
            submitted={!!lead.submitted_at}
            onDone={load}
          />
        </div>
      </div>
    </div>
  )
}

function AiPanel({ id, initial, enabled }: { id: string; initial: AiReview | null; enabled: boolean }) {
  const [review, setReview] = React.useState(initial)
  const [pending, setPending] = React.useState(false)
  if (!enabled && !review) return null
  return (
    <section className="panel rounded-2xl p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-semibold">
          <SparklesIcon aria-hidden className="size-4 text-lime" /> AI summary
        </h2>
        {enabled && (
          <Button
            size="sm"
            variant="ghost"
            disabled={pending}
            onClick={async () => {
              setPending(true)
              const r = await adminAiReview(id).catch(() => null)
              setPending(false)
              if (r?.ok) setReview(r.review)
              else toast(r ? r.error : "That didn’t work. Try again.")
            }}
          >
            {pending ? <Loader2Icon className="animate-spin" /> : null}
            {review ? "Redo" : "Summarise"}
          </Button>
        )}
      </div>
      {review ? (
        <div className="mt-3 grid gap-3 text-sm">
          <p className="leading-relaxed text-fg-soft">{review.summary}</p>
          {review.highlights.length > 0 && (
            <ul className="grid gap-1">
              {review.highlights.map((h) => (
                <li key={h} className="text-positive">+ {h}</li>
              ))}
            </ul>
          )}
          {review.concerns.length > 0 && (
            <ul className="grid gap-1">
              {review.concerns.map((c) => (
                <li key={c} className="text-warn">– {c}</li>
              ))}
            </ul>
          )}
          <p className="text-fg-muted">
            Suggests: <span className="text-fg">{DECISIONS.find((d) => d.id === review.suggestion)?.label}</span>. It only
            suggests; you decide.
          </p>
        </div>
      ) : (
        <p className="mt-2 text-sm text-fg-muted">Reads the CV and answers, then flags strengths and gaps.</p>
      )}
    </section>
  )
}

function DecisionPanel({
  id,
  current,
  note,
  decidedBy,
  submitted,
  onDone,
}: {
  id: string
  current: Decision | null
  note: string | null
  decidedBy: string | null
  submitted: boolean
  onDone: () => void
}) {
  const [choice, setChoice] = React.useState<Decision | null>(current)
  const [text, setText] = React.useState(note ?? "")
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string>()

  async function submit() {
    if (!choice) return setError("Choose a decision.")
    if (text.trim().length < 10) return setError("Write a short reason. The candidate sees it.")
    setPending(true)
    setError(undefined)
    const r = await adminDecideCandidate({ id, decision: choice, note: text }).catch(() => null)
    setPending(false)
    if (!r || !r.ok) return setError(r ? r.error : "That didn’t save. Try again.")
    toast(choice === "accepted" ? `Approved. Member No. ${String(r.memberNo).padStart(4, "0")}. Email sent.` : "Saved. Email sent.")
    onDone()
  }

  return (
    <section className="panel rounded-2xl p-5" aria-labelledby="decide-h">
      <h2 id="decide-h" className="font-semibold">Decision</h2>
      {current && decidedBy && <p className="mt-1 text-xs text-fg-muted">Last decided by {decidedBy}. Changing it emails them again.</p>}
      {!submitted && <p className="mt-1 text-xs text-warn">They haven’t submitted their profile yet.</p>}
      <div role="radiogroup" aria-label="Decision" className="mt-4 grid gap-2">
        {DECISIONS.map((d) => (
          <button
            key={d.id}
            type="button"
            role="radio"
            aria-checked={choice === d.id}
            onClick={() => setChoice(d.id)}
            className={cn(
              "rounded-xl border px-4 py-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/30",
              choice === d.id
                ? d.id === "accepted"
                  ? "border-positive/50 bg-positive/10"
                  : d.id === "waitlist"
                    ? "border-warn/50 bg-warn/10"
                    : "border-danger/50 bg-danger/10"
                : "border-hairline hover:border-hairline-strong"
            )}
          >
            <span className="block font-medium">{d.label}</span>
            <span className="block text-sm text-fg-muted">{d.hint}</span>
          </button>
        ))}
      </div>
      <label className="mt-4 grid gap-2">
        <span className="text-sm font-medium">Reason, shown to the candidate</span>
        <Textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} placeholder="Be specific: what stood out, or what would change it." />
      </label>
      {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
      <Button className="mt-4 w-full" size="lg" disabled={pending} onClick={submit}>
        {pending ? <Loader2Icon className="animate-spin" /> : null} Save and email them
      </Button>
    </section>
  )
}
