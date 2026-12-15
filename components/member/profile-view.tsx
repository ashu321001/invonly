"use client"

import * as React from "react"
import Link from "next/link"
import { ChevronRightIcon, PencilIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { formatLakhs, formatMemberNo, formatNotice } from "@/lib/format"
import { stepHref, type StepId } from "@/lib/onboarding/steps"
import { completeness } from "@/lib/review"
import { useJoinStore } from "@/lib/store/join"
import { useOnboardingStore } from "@/lib/store/onboarding"
import { useReviewStore } from "@/lib/store/review"
import type { CompanyStage, JobFunction, SearchStatus } from "@/types/profile"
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

const dash = "Not added"
const list = (xs: string[]) => (xs.length ? xs.join(", ") : dash)

export function ProfileView() {
  const p = useOnboardingStore()
  const account = useJoinStore((s) => s.account)
  const { verification, memberNo } = useReviewStore()
  const { score, items } = completeness(p, verification)
  const missing = items.filter((i) => !i.done)

  const sections: { id: StepId; anchor?: string; title: string; rows: [string, React.ReactNode][] }[] = [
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
        ["ESOPs", p.pay.hasEsops === "yes" ? (p.pay.esopValue ? `${formatLakhs(p.pay.esopValue)} a year` : "Yes") : p.pay.hasEsops === "no" ? "None" : dash],
        ["Notice", p.pay.servingNotice ? "Serving notice" : p.pay.noticeDays !== undefined ? formatNotice(p.pay.noticeDays) : dash],
      ],
    },
    {
      id: "preferences",
      anchor: "preferences",
      title: "What you want",
      rows: [
        ["Status", p.preferences.status ? statusLabel[p.preferences.status] : dash],
        ["Roles", list(p.preferences.roles)],
        ["Cities", list(p.preferences.cities)],
        ["Companies", list(p.preferences.stages.map((s) => stageLabel[s]))],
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
        ["Education", p.education.college ? `${p.education.degree ? `${p.education.degree}, ` : ""}${p.education.college}${p.education.gradYear ? ` · ${p.education.gradYear}` : ""}` : dash],
        ["Skills", list(p.education.skills)],
        [
          "Proof of work",
          p.education.proof.filter((x) => x.url.trim()).length
            ? p.education.proof
                .filter((x) => x.url.trim())
                .map((x) => (
                  <a key={x.url} href={x.url} target="_blank" rel="noreferrer" className="block truncate underline underline-offset-4">
                    {x.kind}: {x.url.replace(/^https?:\/\//, "")}
                  </a>
                ))
            : dash,
        ],
      ],
    },
  ]

  return (
    <div className="grid gap-10">
      <MemberHeading eyebrow="Profile" title={account?.name ?? "Your profile"}>
        <p>
          Member {formatMemberNo(memberNo ?? 128)}
          {verification && ` · verified at ${verification.domain}`}
          {account?.email && ` · ${account.email}`}
        </p>
      </MemberHeading>

      <section aria-labelledby="strength-heading" className="rounded-card border border-line bg-paper p-5">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="strength-heading" className="font-medium text-ink">Profile strength</h2>
          <p className="font-display text-h3 tabular-nums">{score}%</p>
        </div>
        <Progress value={score} className="mt-3" aria-label="Profile strength" />
        <p className="mt-3 text-sm leading-relaxed text-ink-muted">
          {missing.length ? `Still to add: ${missing.map((i) => i.label.toLowerCase()).join(", ")}.` : "Complete. Keep it current."}
        </p>
      </section>

      <nav aria-label="More" className="grid divide-y divide-line rounded-card border border-line bg-paper">
        {[
          ["/cv-report", "CV report", "Your score and what to fix"],
          ["/card", "How recruiters see you", "Your card and searches"],
          ["/settings/privacy", "Privacy settings", "Blocks, pay band, pause, delete"],
        ].map(([href, label, note]) => (
          <Link key={href} href={href} className="flex items-center justify-between gap-4 px-5 py-4 outline-none hover:bg-bone/40 focus-visible:bg-bone/60">
            <span>
              <span className="block font-medium text-ink">{label}</span>
              <span className="block text-sm text-ink-muted">{note}</span>
            </span>
            <ChevronRightIcon aria-hidden className="size-4 text-ink-muted" />
          </Link>
        ))}
      </nav>

      {sections.map((s) => (
        <ProfileSection key={s.id} {...s} />
      ))}

      <p className="text-sm leading-relaxed text-ink-muted">
        Your exact current pay is never shown to recruiters. It helps us check that the roles you appear for are a real
        step up.
      </p>
    </div>
  )
}

function ProfileSection({ id, anchor, title, rows }: { id: StepId; anchor?: string; title: string; rows: [string, React.ReactNode][] }) {
  const setReturnTo = useOnboardingStore((s) => s.setReturnTo)
  return (
    <section id={anchor} aria-labelledby={`${id}-heading`} className="scroll-mt-24">
      <div className="flex items-center justify-between gap-4 border-b border-line pb-3">
        <h2 id={`${id}-heading`} className="font-display text-h3">{title}</h2>
        <Button asChild size="sm" variant="outline" onClick={() => setReturnTo("/profile")}>
          <Link href={stepHref(id)} aria-label={`Edit ${title.toLowerCase()}`}>
            <PencilIcon /> Edit
          </Link>
        </Button>
      </div>
      <dl className="grid gap-3 pt-4">
        {rows.map(([k, v]) => (
          <div key={k} className="grid gap-0.5 sm:grid-cols-[9rem_1fr] sm:gap-4">
            <dt className="text-sm text-ink-muted">{k}</dt>
            <dd className="min-w-0 text-[0.9375rem] text-ink">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
