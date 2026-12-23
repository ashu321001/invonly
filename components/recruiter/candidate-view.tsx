"use client"

import * as React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import {
  ArrowLeftIcon,
  ArrowUpRightIcon,
  BadgeCheckIcon,
  CopyIcon,
  FileDownIcon,
  LockIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  SparklesIcon,
  UnlockIcon,
} from "lucide-react"
import { toast } from "sonner"
import { Avatar, noticeText } from "@/components/brand/profile-card"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { FREE_REUNLOCK_DAYS, UNLOCK_COST } from "@/data/plans"
import { formatDate } from "@/lib/format"
import { functionLabels, stageLabels, statusLabels } from "@/lib/format-labels"
import { badgeLabels, matchCandidate, toRecruiterCard } from "@/lib/matching"
import { defaultFilters, filtersToSearch, whyTheyFit } from "@/lib/recruiter"
import { ME_RECRUITER, useRecruiterStore } from "@/lib/store/recruiter"
import { useLiveRecruiter } from "@/lib/store/recruiter-live"
import { candidateCvLink, unlockLive } from "@/app/_actions/recruit"
import { cn } from "@/lib/utils"
import { PipelineControls } from "./pipeline-controls"
import { useRecruiterNow } from "./recruiter-frame"
import { usePool } from "./use-pool"

export function CandidateView() {
  const { id } = useParams<{ id: string }>()
  const now = useRecruiterNow()
  const pool = usePool(now)
  const { company, filters, unlocks, credits, plan, view, unlock, live, addLiveUnlock } = useRecruiterStore()
  const { applied, setContact, status: liveStatus } = useLiveRecruiter()
  const [confirming, setConfirming] = React.useState(false)
  const [busy, setBusy] = React.useState(false)
  const record = pool.find((c) => c.id === id)

  // Hidden if the candidate paused search, let preferences lapse, or blocked this company
  const open = { ...defaultFilters, experience: { min: 0, max: 100 }, maxNoticeDays: 90 as const }
  const visible =
    record && !matchCandidate(record, filtersToSearch(open, company!, ME_RECRUITER), company!, now).reasons.some((r) => ["not-searchable", "stale", "blocked"].includes(r))

  React.useEffect(() => {
    if (visible) view(id)
  }, [visible, id, view])

  if (live && liveStatus !== "ready" && !record) {
    return <p className="py-10 text-center text-fg-muted" aria-busy="true">Loading profile…</p>
  }

  if (!record || !visible) {
    return (
      <div className="mx-auto max-w-lg py-10 text-center">
        <h1 className="font-display text-h1">This profile isn’t available.</h1>
        <p className="mt-3 text-fg-soft">The person may have paused their search, or isn’t open to your company right now.</p>
        <Button asChild variant="outline" className="mt-6">
          <Link href="/r/search">
            <ArrowLeftIcon /> Back to search
          </Link>
        </Button>
      </div>
    )
  }

  const p = record.profile
  const card = toRecruiterCard({ id: record.id, name: record.name, profile: p, verification: record.verification })
  const didApply = live && applied.includes(record.id)
  const done = unlocks.find((u) => u.candidateId === record.id) ?? (didApply ? { at: "", candidateId: record.id } : undefined)
  const why = whyTheyFit(record, filters, company!)
  const proof = p.education.proof.filter((x) => x.url.trim())

  async function doUnlock() {
    if (live) {
      if (busy) return
      setBusy(true)
      const res = await unlockLive(record!.id, "Search")
      setBusy(false)
      if (!res.ok) {
        toast(res.reason === "no-credits" ? "You’re out of credits. Request more from the Credits page." : res.error)
        return
      }
      setContact(record!.id, res.contact)
      addLiveUnlock(record!.id, res.credits)
      toast(res.charged ? `${record!.name} unlocked. They’ll see that ${company?.name} did.` : "Already unlocked. No credit used.")
      return
    }
    const r = unlock(record!.id)
    if (!r.ok) {
      toast(r.reason === "no-plan" ? "Choose a plan to unlock contact details." : "You’re out of credits. Buy a pack to keep unlocking.")
      return
    }
    toast(r.free ? "Already unlocked by your team. No credit used." : `${record!.name} unlocked. They’ll see that ${company?.name} did.`)
  }

  return (
    <div className="grid gap-6">
      <Link href="/r/search" className="inline-flex w-fit items-center gap-1.5 rounded-md text-sm text-fg-muted outline-none hover:text-fg focus-visible:ring-3 focus-visible:ring-ring/30">
        <ArrowLeftIcon aria-hidden className="size-4" /> Back to search
      </Link>

      <div className="grid gap-6 lg:grid-cols-[1fr_22rem] lg:items-start">
        <div className="grid gap-4">
          <section className="panel rounded-[22px] p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <Avatar name={record.name} className="size-16 text-xl" />
              <div className="min-w-0">
                <h1 className="flex flex-wrap items-center gap-2 font-display text-h2 tracking-[-0.035em]">
                  {record.name}
                  {card.badges.includes("work-verified") && <BadgeCheckIcon aria-label="Work email verified" className="size-6 text-positive" />}
                </h1>
                <p className="mt-1 text-fg-soft">
                  {p.employment.title}
                  {p.employment.company && ` at ${p.employment.company}`}
                  {card.employerNote && <span className="text-fg-muted"> · {card.employerNote}</span>}
                </p>
                <p className="mt-1 flex flex-wrap items-center gap-x-3 text-sm text-fg-muted">
                  <span className="inline-flex items-center gap-1">
                    <MapPinIcon aria-hidden className="size-3.5" /> {p.preferences.cities.join(", ")}
                  </span>
                  <span>
                    {p.employment.totalYears === 0 ? "Under a year" : `${p.employment.totalYears} years`} ·{" "}
                    {p.employment.function ? functionLabels[p.employment.function] : ""}
                  </span>
                </p>
              </div>
            </div>
            {card.badges.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-2">
                {card.badges.map((b) => (
                  <li key={b} className="rounded-full border border-positive/30 bg-positive/10 px-2.5 py-1 text-xs font-medium text-positive">
                    {badgeLabels[b]}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {why.length > 0 && (
            <section className="panel rounded-2xl p-5" aria-labelledby="why-h">
              <h2 id="why-h" className="flex items-center gap-2 font-semibold">
                <SparklesIcon aria-hidden className="size-4 text-lime" /> Why this works both ways
              </h2>
              <ul className="mt-3 grid gap-1.5 text-sm text-fg-soft">
                {why.map((w) => (
                  <li key={w}>· {w}</li>
                ))}
              </ul>
            </section>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <Section title="What they want">
              <Row k="Status" v={p.preferences.status ? statusLabels[p.preferences.status] : "–"} />
              <Row k="Roles" v={p.preferences.roles.join(", ") || "–"} />
              <Row k="Locations" v={p.preferences.cities.join(", ")} />
              <Row k="Companies" v={p.preferences.stages.map((s) => stageLabels[s]).join(", ")} />
              <Row k="Relocation" v={p.preferences.openToRelocate ? "Open to relocating" : "Not mentioned"} />
            </Section>
            <Section title="Pay and timing">
              <Row k="Expects" v={card.payBand && (card.payBandVisible || done) ? `₹${card.payBand.min}–${card.payBand.max} L fixed` : "Shown on unlock"} />
              <Row k="Notice" v={noticeText(card.notice)} />
              <Row k="Offer in hand" v={p.expectations.offerInHand === "yes" ? "Yes" : "No"} />
              <p className="pt-1 text-xs text-fg-muted">Current pay is never shared with recruiters.</p>
            </Section>
          </div>

          <Section title="Skills">
            <ul className="flex flex-wrap gap-1.5">
              {p.education.skills.map((s) => (
                <li key={s} className="rounded-full border border-hairline-strong px-2.5 py-1 text-sm text-fg-soft">
                  {s}
                </li>
              ))}
            </ul>
          </Section>

          <div className="grid gap-4 md:grid-cols-2">
            <Section title="Education">
              <p className="text-fg-soft">
                {[p.education.degree, p.education.college].filter(Boolean).join(", ")}
                {p.education.gradYear ? ` · ${p.education.gradYear}` : ""}
              </p>
            </Section>
            <Section title="Proof of work">
              {proof.length === 0 ? (
                <p className="text-fg-muted">None added.</p>
              ) : (
                proof.map((x) =>
                  done ? (
                    <a key={x.url} href={x.url} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-fg underline decoration-white/25 underline-offset-4 hover:decoration-lime">
                      {x.kind} <ArrowUpRightIcon aria-hidden className="size-3.5" />
                    </a>
                  ) : (
                    <p key={x.url} className="flex items-center gap-1.5 text-fg-soft">
                      {x.kind} <span className="text-xs text-fg-muted">· link opens on unlock</span>
                    </p>
                  )
                )
              )}
            </Section>
          </div>
        </div>

        <aside className="grid gap-4 lg:sticky lg:top-6">
          {done ? (
            <section className="panel rounded-[22px] border-positive/30 p-5" aria-labelledby="contact-h">
              <p className="inline-flex items-center gap-1.5 text-sm font-medium text-positive">
                <UnlockIcon aria-hidden className="size-4" /> {done.at ? `Unlocked ${formatDate(done.at)}` : "Applied to your job"}
              </p>
              <h2 id="contact-h" className="mt-3 font-display text-xl tracking-[-0.03em]">
                Contact
              </h2>
              <ul className="mt-3 grid gap-2">
                <Contact icon={MailIcon} label="Email" value={record.contact.email} href={`mailto:${record.contact.email}`} />
                <Contact icon={PhoneIcon} label="Phone" value={record.contact.phone} href={`tel:${record.contact.phone.replace(/\s/g, "")}`} />
              </ul>
              <Button
                variant="outline"
                className="mt-3 w-full"
                onClick={async () => {
                  if (!live) return toast(`Preview: ${p.cv?.name ?? "the CV"} would download here.`)
                  const res = await candidateCvLink(record.id)
                  if (res.ok) window.open(res.url, "_blank", "noopener")
                  else toast(res.error)
                }}
              >
                <FileDownIcon /> Download CV
              </Button>
              <p className="mt-3 text-xs leading-relaxed text-fg-muted">
                Write like a person: why this role, why them. Mass messages can be reported and cost access.
              </p>
            </section>
          ) : (
            <section className="panel rounded-[22px] p-5" aria-labelledby="unlock-h">
              <h2 id="unlock-h" className="flex items-center gap-2 font-display text-xl tracking-[-0.03em]">
                <LockIcon aria-hidden className="size-5 text-lime" /> Contact locked
              </h2>
              <div aria-hidden className="mt-3 grid gap-2 rounded-xl border border-dashed border-lime/30 bg-lime/[0.03] p-3 text-sm">
                <span className="blur-[5px] select-none">{record.name.split(" ")[0].toLowerCase()}@mailbox.in</span>
                <span className="blur-[5px] select-none">+91 98•• ••• •••</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-fg-muted">
                Unlock to get email, phone and CV. {record.name.split(" ")[0]} will see that {company?.name} unlocked them.
              </p>
              {plan || live ? (
                <>
                  <Button size="lg" className="mt-4 w-full" disabled={busy} onClick={() => (credits < UNLOCK_COST ? doUnlock() : setConfirming(true))}>
                    <UnlockIcon /> Unlock for {UNLOCK_COST} credit
                  </Button>
                  <p className="mt-2 text-center text-xs text-fg-muted">
                    {credits} {credits === 1 ? "credit" : "credits"} left
                    {credits < UNLOCK_COST && (
                      <>
                        {" · "}
                        <Link href="/r/billing" className="text-lime underline underline-offset-4">
                          {live ? "Get credits" : "Buy credits"}
                        </Link>
                      </>
                    )}
                  </p>
                </>
              ) : (
                <>
                  <Button asChild size="lg" className="mt-4 w-full">
                    <Link href="/r/billing">Choose a plan to unlock</Link>
                  </Button>
                  <p className="mt-2 text-center text-xs text-fg-muted">Searching and reading profiles stays free.</p>
                </>
              )}
            </section>
          )}
          {done && done.at && <PipelineControls candidateId={record.id} />}
        </aside>
      </div>

      <Dialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-display text-h3">Unlock {record.name}?</DialogTitle>
            <DialogDescription>
              Uses {UNLOCK_COST} credit; you’ll have {credits - UNLOCK_COST} left. They’ll see that {company?.name} unlocked
              them. Unlocking them again within {FREE_REUNLOCK_DAYS / 365 === 1 ? "12 months" : `${FREE_REUNLOCK_DAYS} days`} is free.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="ghost">Cancel</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button onClick={doUnlock}>
                <UnlockIcon /> Unlock
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function Section({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("panel rounded-2xl p-5", className)}>
      <h2 className="font-semibold">{title}</h2>
      <div className="mt-3 grid gap-2 text-[0.9375rem]">{children}</div>
    </section>
  )
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[7rem_1fr] gap-3">
      <span className="text-sm text-fg-muted">{k}</span>
      <span className="min-w-0 text-fg-soft">{v}</span>
    </div>
  )
}

function Contact({ icon: Icon, label, value, href }: { icon: typeof MailIcon; label: string; value: string; href: string }) {
  return (
    <li className="flex items-center gap-3 rounded-xl border border-hairline bg-white/[0.02] px-3 py-2.5">
      <Icon aria-hidden className="size-4 shrink-0 text-lime" />
      <a href={href} className="min-w-0 flex-1 truncate text-sm outline-none hover:underline focus-visible:underline" aria-label={`${label}: ${value}`}>
        {value}
      </a>
      <button
        type="button"
        aria-label={`Copy ${label.toLowerCase()}`}
        className="rounded-md p-1 text-fg-muted outline-none hover:text-fg focus-visible:ring-3 focus-visible:ring-ring/30"
        onClick={() => {
          void navigator.clipboard?.writeText(value)
          toast(`${label} copied.`)
        }}
      >
        <CopyIcon className="size-4" />
      </button>
    </li>
  )
}
