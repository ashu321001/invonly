"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowUpRightIcon, BadgeCheckIcon, FileTextIcon, LockIcon, PencilIcon } from "lucide-react"
import { Avatar } from "@/components/brand/profile-card"
import { EmbeddedStepContext } from "@/components/onboarding/embedded"
import { CvStep } from "@/components/onboarding/steps/cv-step"
import { EducationStep } from "@/components/onboarding/steps/education-step"
import { EmploymentStep } from "@/components/onboarding/steps/employment-step"
import { ExpectationsStep } from "@/components/onboarding/steps/expectations-step"
import { PayStep } from "@/components/onboarding/steps/pay-step"
import { PreferencesStep } from "@/components/onboarding/steps/preferences-step"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { formatDate, formatLakhs, formatMemberNo, formatNotice } from "@/lib/format"
import type { StepId } from "@/lib/onboarding/steps"
import { completeness } from "@/lib/review"
import { useJoinStore } from "@/lib/store/join"
import { useOnboardingStore } from "@/lib/store/onboarding"
import { useReviewStore } from "@/lib/store/review"
import type { CompanyStage, JobFunction, SearchStatus } from "@/types/profile"
import { Ring, Tile } from "./dash-parts"
import { MemberHeading } from "./member-frame"

const fnLabel: Record<JobFunction, string> = {
  product: "Product",
  engineering: "Engineering",
  "data-ml": "Data and ML",
  "eng-management": "Engineering management",
}
const statusLabel: Record<SearchStatus, string> = {
  active: "Actively looking",
  open: "Open to the right role",
  exploring: "Just exploring",
}
const stageLabel: Record<CompanyStage, string> = {
  early: "Early stage",
  growth: "Growth stage",
  late: "Late stage",
  listed: "Listed",
  gcc: "India centres",
}

type Editable = Exclude<StepId, "privacy">

const STEP_VIEW: Record<Editable, React.ComponentType> = {
  cv: CvStep,
  employment: EmploymentStep,
  pay: PayStep,
  preferences: PreferencesStep,
  expectations: ExpectationsStep,
  education: EducationStep,
}

const dash = <span className="text-fg-muted">Not added</span>

function Chips({ items }: { items: string[] }) {
  if (!items.length) return dash
  return (
    <span className="flex flex-wrap gap-1.5">
      {items.map((x) => (
        <span key={x} className="rounded-full border border-hairline-strong bg-white/[0.03] px-2.5 py-0.5 text-sm text-fg-soft">
          {x}
        </span>
      ))}
    </span>
  )
}

export function ProfileView() {
  const p = useOnboardingStore()
  const account = useJoinStore((s) => s.account)
  const { verification, memberNo } = useReviewStore()
  const { score, items } = completeness(p, verification)
  const missing = items.filter((i) => !i.done)
  const [editing, setEditing] = React.useState<Editable | null>(null)
  const snapshot = React.useRef<Partial<ReturnType<typeof useOnboardingStore.getState>> | null>(null)

  function open(id: Editable) {
    const s = useOnboardingStore.getState()
    snapshot.current = {
      cv: s.cv,
      cvSkipped: s.cvSkipped,
      employment: s.employment,
      pay: s.pay,
      preferences: s.preferences,
      expectations: s.expectations,
      education: s.education,
      privacy: s.privacy,
      preferencesUpdatedAt: s.preferencesUpdatedAt,
    }
    setEditing(id)
  }
  function cancel() {
    if (snapshot.current) useOnboardingStore.setState(snapshot.current)
    snapshot.current = null
    setEditing(null)
  }
  function done() {
    snapshot.current = null
    setEditing(null)
  }
  const embedded = React.useMemo(() => ({ onDone: done, onCancel: cancel }), [])
  const Step = editing ? STEP_VIEW[editing] : null

  const name = account?.name ?? "Your profile"
  const proof = p.education.proof.filter((x) => x.url.trim())

  const sections: { id: Editable; anchor?: string; title: string; rows: [string, React.ReactNode][] }[] = [
    {
      id: "employment",
      title: "Current job",
      rows: [
        ["Role", p.employment.title ? `${p.employment.title}${p.employment.company ? ` at ${p.employment.company}` : ""}` : dash],
        ["Function", p.employment.function ? fnLabel[p.employment.function] : dash],
        ["Experience", p.employment.totalYears !== undefined ? `${p.employment.totalYears} years` : dash],
      ],
    },
    {
      id: "pay",
      title: "Pay and notice",
      rows: [
        ["Fixed", p.pay.fixed !== undefined ? formatLakhs(p.pay.fixed) : dash],
        ["Variable", p.pay.variable !== undefined ? formatLakhs(p.pay.variable) : dash],
        [
          "ESOPs",
          p.pay.hasEsops === "yes" ? (p.pay.esopValue ? `${formatLakhs(p.pay.esopValue)} a year` : "Yes") : p.pay.hasEsops === "no" ? "None" : dash,
        ],
        ["Notice", p.pay.servingNotice ? "Serving notice" : p.pay.noticeDays !== undefined ? formatNotice(p.pay.noticeDays) : dash],
      ],
    },
    {
      id: "preferences",
      anchor: "preferences",
      title: "What you want",
      rows: [
        ["Status", p.preferences.status ? statusLabel[p.preferences.status] : dash],
        ["Roles", <Chips key="r" items={p.preferences.roles} />],
        ["Cities", <Chips key="c" items={p.preferences.cities} />],
        ["Companies", <Chips key="s" items={p.preferences.stages.map((s) => stageLabel[s])} />],
      ],
    },
    {
      id: "expectations",
      title: "Pay and timing",
      rows: [
        ["Expected", p.expectations.expected !== undefined ? formatLakhs(p.expectations.expected) : dash],
        ["Minimum", p.expectations.minimum !== undefined ? formatLakhs(p.expectations.minimum) : dash],
        ["Offer in hand", p.expectations.offerInHand === "yes" ? "Yes" : p.expectations.offerInHand === "no" ? "No" : dash],
      ],
    },
    {
      id: "education",
      title: "Education and skills",
      rows: [
        [
          "Education",
          p.education.college
            ? `${p.education.degree ? `${p.education.degree}, ` : ""}${p.education.college}${p.education.gradYear ? ` · ${p.education.gradYear}` : ""}`
            : dash,
        ],
        ["Skills", <Chips key="k" items={p.education.skills} />],
        [
          "Proof of work",
          proof.length
            ? proof.map((x) => (
                <a
                  key={x.url}
                  href={x.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 truncate text-fg underline decoration-white/25 underline-offset-4 hover:decoration-lime"
                >
                  <span className="text-fg-muted">{x.kind}</span> {x.url.replace(/^https?:\/\//, "")}
                  <ArrowUpRightIcon aria-hidden className="size-3.5 shrink-0 text-fg-muted" />
                </a>
              ))
            : dash,
        ],
      ],
    },
  ]

  return (
    <div className="grid gap-8">
      <MemberHeading eyebrow="My profile" title="Keep it sharp. Recruiters search on this.">
        <p>Edit any section in place. Changes show on your card straight away.</p>
      </MemberHeading>

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Tile className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <Avatar name={name} className="size-16 text-xl" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-h3 tracking-[-0.03em]">{name}</h2>
              {verification && (
                <Badge variant="positive">
                  <BadgeCheckIcon /> Verified at {verification.domain}
                </Badge>
              )}
            </div>
            <p className="mt-1 text-fg-soft">
              {p.employment.title || "Your role"}
              {p.employment.company && ` at ${p.employment.company}`}
            </p>
            <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-fg-muted">
              <span>Member {formatMemberNo(memberNo ?? 128)}</span>
              {account?.email && (
                <span className="flex items-center gap-1">
                  <LockIcon aria-hidden className="size-3.5" /> {account.email}
                </span>
              )}
            </p>
          </div>
          <Button asChild variant="outline" size="sm" className="w-fit">
            <Link href="/card">See recruiter view</Link>
          </Button>
        </Tile>

        <Tile className="flex items-center gap-5">
          <Ring value={score} size={84} label="Profile strength" />
          <div className="min-w-0">
            <h2 className="font-semibold">Profile strength</h2>
            <p className="mt-1 text-sm leading-relaxed text-fg-muted">
              {missing.length
                ? `Add ${missing
                    .slice(0, 2)
                    .map((i) => i.label.toLowerCase())
                    .join(" and ")} to rank higher in searches.`
                : "Complete. Keep it current."}
            </p>
          </div>
        </Tile>
      </div>

      <Tile className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="flex size-11 items-center justify-center rounded-xl border border-hairline-strong bg-white/[0.03]">
            <FileTextIcon aria-hidden className="size-5 text-lime" />
          </span>
          <div>
            <h2 className="font-semibold">CV</h2>
            <p className="text-sm text-fg-muted">
              {p.cv ? `${p.cv.name} · uploaded ${formatDate(p.cv.uploadedAt)}` : "No CV yet. Recruiters get it when they unlock you."}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="ghost" size="sm">
            <Link href="/cv-report">CV report</Link>
          </Button>
          <Button variant="outline" size="sm" onClick={() => open("cv")}>
            {p.cv ? "Replace" : "Upload"}
          </Button>
        </div>
      </Tile>

      <div className="grid gap-4 lg:grid-cols-2">
        {sections.map((s) => (
          <ProfileSection key={s.id} {...s} onEdit={() => open(s.id)} />
        ))}
        <Tile className="flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-display text-xl tracking-[-0.03em]">Privacy</h2>
            <p className="mt-2 text-sm leading-relaxed text-fg-muted">
              {p.privacy.blocked.length} {p.privacy.blocked.length === 1 ? "company" : "companies"} blocked · pay band{" "}
              {p.privacy.showPayBand ? "shown" : "hidden"} before unlock. Your exact current pay is never shown to
              recruiters.
            </p>
          </div>
          <Button asChild variant="outline" size="sm" className="w-fit">
            <Link href="/settings/privacy">Privacy &amp; settings</Link>
          </Button>
        </Tile>
      </div>

      <Sheet open={editing !== null} onOpenChange={(o) => !o && cancel()}>
        <SheetContent side="right" className="w-full gap-0 overflow-y-auto p-6 pt-14 data-[side=right]:sm:max-w-xl">
          <SheetTitle className="sr-only">Edit {editing ?? "profile"}</SheetTitle>
          <SheetDescription className="sr-only">Changes are saved when you choose Save changes.</SheetDescription>
          <EmbeddedStepContext.Provider value={embedded}>
            <div data-step-form>{Step && <Step />}</div>
          </EmbeddedStepContext.Provider>
        </SheetContent>
      </Sheet>
    </div>
  )
}

function ProfileSection({
  id,
  anchor,
  title,
  rows,
  onEdit,
}: {
  id: Editable
  anchor?: string
  title: string
  rows: [string, React.ReactNode][]
  onEdit: () => void
}) {
  return (
    <Tile id={anchor} aria-labelledby={`${id}-heading`} className="scroll-mt-24">
      <div className="flex items-center justify-between gap-4">
        <h2 id={`${id}-heading`} className="font-display text-xl tracking-[-0.03em]">
          {title}
        </h2>
        <Button size="sm" variant="ghost" onClick={onEdit} aria-label={`Edit ${title.toLowerCase()}`}>
          <PencilIcon /> Edit
        </Button>
      </div>
      <dl className="mt-4 grid gap-3">
        {rows.map(([k, v]) => (
          <div key={k} className="grid gap-1 sm:grid-cols-[8rem_1fr] sm:gap-4">
            <dt className="text-sm text-fg-muted">{k}</dt>
            <dd className="min-w-0 text-[0.9375rem] text-fg">{v}</dd>
          </div>
        ))}
      </dl>
    </Tile>
  )
}
