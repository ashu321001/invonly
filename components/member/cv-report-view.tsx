"use client"

import * as React from "react"
import Link from "next/link"
import { CheckIcon, FileTextIcon, Loader2Icon, PlusIcon, SparklesIcon } from "lucide-react"
import { getCvReport } from "@/app/_actions/cv"
import { useAccountStore } from "@/lib/store/account"
import type { CvReport } from "@/lib/server/ai"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { stepHref } from "@/lib/onboarding/steps"
import { cvReport } from "@/lib/member"
import { useOnboardingStore } from "@/lib/store/onboarding"
import { MemberHeading } from "./member-frame"

type Live = { state: "off" } | { state: "loading" } | { state: "done"; report: CvReport | null; hasCv: boolean } | { state: "error"; error: string }

/** In live mode, the report Claude Haiku wrote from the uploaded CV. */
function useLiveReport(): Live {
  const live = useAccountStore((s) => s.me?.mode === "live" && s.me.signedIn)
  const [res, setRes] = React.useState<Live>({ state: "loading" })
  React.useEffect(() => {
    if (!live) return
    let gone = false
    getCvReport()
      .then((r) => {
        if (gone) return
        if (!r.ok) setRes({ state: "error", error: r.error })
        else if (!r.live) setRes({ state: "off" })
        else setRes({ state: "done", report: r.report, hasCv: r.hasCv })
      })
      .catch(() => !gone && setRes({ state: "error", error: "We couldn’t load your report. Refresh to try again." }))
    return () => {
      gone = true
    }
  }, [live])
  return live ? res : { state: "off" }
}

function AiReport({ report }: { report: CvReport }) {
  const verdict = report.score >= 80 ? "Strong" : report.score >= 60 ? "Good, with clear fixes" : "Needs work"
  return (
    <>
      <section aria-labelledby="score-heading" className="rounded-card border border-line bg-paper p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="score-heading" className="text-sm text-ink-muted">CV score</h2>
            <p className="mt-1 font-display text-display leading-none tabular-nums">
              {report.score}
              <span className="text-h3 text-ink-muted">/100</span>
            </p>
          </div>
          <Badge variant={report.score >= 80 ? "positive" : "caution"}>{verdict}</Badge>
        </div>
        <p className="mt-5 text-[0.9375rem] leading-relaxed text-ink-soft">{report.headline}</p>
        <p className="mt-4 flex items-center gap-2 text-xs text-ink-muted">
          <SparklesIcon aria-hidden className="size-3.5" /> Read by AI from the CV you uploaded. Use it as a second opinion.
        </p>
      </section>
      {report.fixes.length > 0 && (
        <section aria-labelledby="fix-heading" className="grid gap-4">
          <h2 id="fix-heading" className="font-display text-h3">What to fix first</h2>
          <ol className="grid gap-3">
            {report.fixes.map((f, i) => (
              <li key={f.title} className="grid grid-cols-[2rem_1fr] gap-x-2 rounded-card border border-line bg-paper p-5">
                <span className="font-display text-lg text-oxblood tabular-nums">{i + 1}</span>
                <div>
                  <p className="font-medium text-ink">{f.title}</p>
                  <p className="mt-1 text-[0.9375rem] leading-relaxed text-ink-soft">{f.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}
      {report.strengths.length > 0 && (
        <section aria-labelledby="strong-heading" className="grid gap-4">
          <h2 id="strong-heading" className="font-display text-h3">What’s already working</h2>
          <ul className="grid gap-3">
            {report.strengths.map((s) => (
              <li key={s} className="flex items-start gap-3 text-[0.9375rem] leading-relaxed text-ink-soft">
                <CheckIcon aria-hidden className="mt-1 size-4 shrink-0 text-sage" />
                {s}
              </li>
            ))}
          </ul>
        </section>
      )}
      {report.keywords.length > 0 && (
        <section aria-labelledby="kw-heading" className="grid gap-4">
          <h2 id="kw-heading" className="font-display text-h3">Keywords recruiters will match you on</h2>
          <ul className="flex flex-wrap gap-2">
            {report.keywords.map((k) => (
              <li key={k} className="rounded-full border border-lime/40 bg-lime/10 px-3 py-1.5 text-sm text-lime">
                {k}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}

export function CvReportView() {
  const live = useLiveReport()
  const profile = useOnboardingStore()
  const setReturnTo = useOnboardingStore((s) => s.setReturnTo)
  const r = cvReport(profile)
  const verdict = r.score >= 80 ? "Strong" : r.score >= 60 ? "Good, with clear fixes" : "Needs work"

  return (
    <div className="grid gap-12">
      <MemberHeading eyebrow="CV report" title="What your CV tells a recruiter.">
        <p>What a recruiter reads in the first minute after unlocking you, and what would make it land harder.</p>
      </MemberHeading>

      {live.state === "loading" && (
        <p role="status" className="flex items-center gap-3 rounded-card border border-line bg-paper p-6 text-ink-soft">
          <Loader2Icon aria-hidden className="size-4 animate-spin" /> Reading your CV. This takes about 20 seconds the first time.
        </p>
      )}
      {live.state === "error" && <p role="alert" className="text-sm text-destructive">{live.error}</p>}
      {live.state === "done" && live.report && <AiReport report={live.report} />}
      {live.state === "done" && !live.report && (
        <p className="rounded-card border border-line bg-paper p-6 text-ink-soft">
          {live.hasCv
            ? "We couldn’t read your CV automatically. Here’s a report from your profile instead."
            : "Upload your CV to get a full report. Until then, here’s what your profile shows."}
        </p>
      )}
      {!(live.state === "done" && live.report) && live.state !== "loading" && (
        <>

      <section aria-labelledby="score-heading" className="rounded-card border border-line bg-paper p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="score-heading" className="text-sm text-ink-muted">CV score</h2>
            <p className="mt-1 font-display text-display leading-none tabular-nums">
              {r.score}
              <span className="text-h3 text-ink-muted">/100</span>
            </p>
          </div>
          <Badge variant={r.score >= 80 ? "positive" : "caution"}>{verdict}</Badge>
        </div>
        {r.fileName && (
          <p className="mt-4 flex items-center gap-2 text-sm text-ink-muted">
            <FileTextIcon aria-hidden className="size-4" /> {r.fileName}
          </p>
        )}
        <dl className="mt-6 grid gap-5">
          {r.parts.map((p) => (
            <div key={p.label} className="grid gap-1.5">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="font-medium text-ink">{p.label}</dt>
                <dd className="text-sm text-ink-muted tabular-nums">
                  {p.score}/{p.max}
                </dd>
              </div>
              <Progress value={(p.score / p.max) * 100} aria-label={`${p.label} score`} />
              <p className="text-sm leading-relaxed text-ink-muted">{p.note}</p>
            </div>
          ))}
        </dl>
      </section>

      {r.fixes.length > 0 && (
        <section aria-labelledby="fix-heading" className="grid gap-4">
          <h2 id="fix-heading" className="font-display text-h3">What to fix first</h2>
          <ol className="grid gap-3">
            {r.fixes.map((f, i) => (
              <li key={f.title} className="grid grid-cols-[2rem_1fr] gap-x-2 rounded-card border border-line bg-paper p-5">
                <span className="font-display text-lg text-oxblood tabular-nums">{i + 1}</span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-ink">{f.title}</p>
                    <Badge variant={f.impact === "High" ? "accent" : "outline"}>{f.impact} impact</Badge>
                  </div>
                  <p className="mt-1 text-[0.9375rem] leading-relaxed text-ink-soft">{f.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {r.strengths.length > 0 && (
        <section aria-labelledby="strong-heading" className="grid gap-4">
          <h2 id="strong-heading" className="font-display text-h3">What’s already working</h2>
          <ul className="grid gap-3">
            {r.strengths.map((s) => (
              <li key={s} className="flex items-start gap-3 text-[0.9375rem] leading-relaxed text-ink-soft">
                <CheckIcon aria-hidden className="mt-1 size-4 shrink-0 text-sage" />
                {s}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="kw-heading" className="grid gap-4">
        <div>
          <h2 id="kw-heading" className="font-display text-h3">Skills recruiters search for</h2>
          <p className="mt-1 text-sm leading-relaxed text-ink-muted">
            From this month’s searches in your field. Filled ones are on your profile.
          </p>
        </div>
        <ul className="flex flex-wrap gap-2" aria-label="Searched skills">
          {r.keywords.map((k) => (
            <li
              key={k.keyword}
              className={
                k.have
                  ? "inline-flex items-center gap-1.5 rounded-full border border-lime/40 bg-lime/10 px-3 py-1.5 text-sm text-lime"
                  : "inline-flex items-center gap-1.5 rounded-full border border-dashed border-ink/25 px-3 py-1.5 text-sm text-ink-muted"
              }
            >
              {k.have && <CheckIcon aria-hidden className="size-3.5" />}
              {k.keyword}
              <span className="sr-only">{k.have ? " (on your profile)" : " (not on your profile)"}</span>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" onClick={() => setReturnTo("/cv-report")}>
            <Link href={stepHref("education")}>
              <PlusIcon /> Edit skills
            </Link>
          </Button>
          <Button asChild variant="ghost" onClick={() => setReturnTo("/cv-report")}>
            <Link href={stepHref("cv")}>Upload a new CV</Link>
          </Button>
        </div>
      </section>

      </>
      )}

      {live.state === "off" && (
        <p className="text-sm leading-relaxed text-ink-muted">
          Preview: the CV reader is simulated in this version, so the impact findings are sample findings.
        </p>
      )}
    </div>
  )
}
