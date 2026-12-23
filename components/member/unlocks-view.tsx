"use client"

import * as React from "react"
import Link from "next/link"
import { BadgeCheckIcon, BanIcon, FlagIcon, UndoIcon, UnlockIcon } from "lucide-react"
import { toast } from "sonner"
import { ChoiceCards } from "@/components/brand/choice-card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"
import { formatAgo, formatDate } from "@/lib/format"
import { WINDOW_DAYS, type UnlockRow } from "@/lib/member"
import { useMemberStore } from "@/lib/store/member"
import { useOnboardingStore } from "@/lib/store/onboarding"
import type { SpamReport } from "@/types/recruiter"
import { CompanyLogo, CountUp, Tile } from "./dash-parts"
import { MemberHeading } from "./member-frame"
import { useActivity } from "./use-activity"
import { reportCompany } from "@/app/_actions/recruit"

const reportReasons: { value: SpamReport["reason"]; label: string }[] = [
  { value: "spam", label: "Mass or copy-paste messages" },
  { value: "not-real-role", label: "Not a real role" },
  { value: "asked-for-money", label: "Asked me for money" },
  { value: "other", label: "Something else" },
]

export function useBlocking() {
  const blocked = useOnboardingStore((s) => s.privacy.blocked)
  const update = useOnboardingStore((s) => s.update)
  const isBlocked = (name: string) => blocked.some((b) => b.toLowerCase() === name.toLowerCase())
  return {
    isBlocked,
    block: (name: string) => !isBlocked(name) && update("privacy", { blocked: [...blocked, name] }),
    unblock: (name: string) => update("privacy", { blocked: blocked.filter((b) => b.toLowerCase() !== name.toLowerCase()) }),
  }
}

export function UnlocksView() {
  const { now, unlocks, stats } = useActivity()
  const reports = useMemberStore((s) => s.reports)
  const { isBlocked, unblock } = useBlocking()
  const blockedCount = useOnboardingStore((s) => s.privacy.blocked.length)
  const [blocking, setBlocking] = React.useState<UnlockRow | null>(null)
  const [reporting, setReporting] = React.useState<UnlockRow | null>(null)

  return (
    <div className="grid gap-8">
      <MemberHeading eyebrow="Recruiters" title="Recruiters who unlocked you.">
        <p>
          Every company that unlocked your contact details, the verified recruiter who did it and when. Block or report
          anyone in one tap.
        </p>
      </MemberHeading>

      <dl className="grid grid-cols-3 gap-3">
        {[
          ["Unlocks", stats.unlocks, "text-lime"],
          ["Profile views", stats.views, ""],
          ["Blocked", blockedCount, ""],
        ].map(([label, value, tone]) => (
          <Tile key={label as string} className="p-4 sm:p-5">
            <dt className="text-xs text-fg-muted sm:text-sm">{label}</dt>
            <dd className={`mt-1 font-display text-h2 tracking-[-0.04em] tabular-nums ${tone}`}>
              <CountUp value={value as number} />
            </dd>
          </Tile>
        ))}
      </dl>
      <p className="-mt-4 text-sm leading-relaxed text-fg-muted">
        Last {WINDOW_DAYS} days. Views are counted, not named: a recruiter viewing your card never gets your contact
        details. Unlocks are always named.
      </p>

      {unlocks.length === 0 ? (
        <Tile className="border-dashed px-6 py-12 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-lime/10">
            <UnlockIcon aria-hidden className="size-5 text-lime" />
          </span>
          <p className="mt-4 font-display text-h3 tracking-[-0.03em]">No unlocks yet.</p>
          <p className="mx-auto mt-2 max-w-sm text-[0.9375rem] leading-relaxed text-fg-muted">
            When a verified recruiter unlocks you, they’ll appear here with the date, and we’ll email you.
          </p>
          <Button asChild variant="outline" className="mt-5">
            <Link href="/card">See the searches you appear in</Link>
          </Button>
        </Tile>
      ) : (
        <ul className="grid gap-3">
          {unlocks.map((u) => {
            const blocked = isBlocked(u.company.name)
            const reported = reports.some((r) => r.unlockId === u.id)
            return (
              <li key={u.id}>
                <Tile className={`p-5 transition-colors sm:p-6 ${blocked ? "opacity-60" : "hover:border-hairline-strong"}`}>
                  <div className="flex items-start gap-4">
                    <CompanyLogo name={u.company.name} className="size-12 text-base" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                        <h2 className="font-display text-xl tracking-[-0.03em]">{u.company.name}</h2>
                        <time dateTime={u.at} className="text-sm text-fg-muted" title={formatDate(u.at)}>
                          {formatAgo(u.at, now)}
                        </time>
                      </div>
                      <p className="mt-0.5 text-sm text-fg-muted">
                        {u.company.sector} · {u.company.stageLabel} · {u.company.size}
                      </p>
                      {u.recruiter && (
                        <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.9375rem]">
                          <span className="font-semibold text-fg">{u.recruiter.name}</span>
                          <span className="text-fg-muted">{u.recruiter.title}</span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-positive/10 px-2 py-0.5 text-xs font-medium text-positive">
                            <BadgeCheckIcon aria-hidden className="size-3.5" /> Verified recruiter
                          </span>
                        </p>
                      )}
                      {u.search && (
                        <p className="mt-2 text-sm text-fg-muted">
                          Found you searching for <span className="text-fg-soft">“{u.search.label}”</span>
                        </p>
                      )}
                      <p className="mt-2 flex items-center gap-1.5 text-sm text-fg-muted">
                        <UnlockIcon aria-hidden className="size-3.5 text-lime" /> Received your email, phone and CV
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-hairline pt-4 sm:pl-16">
                    {blocked ? (
                      <>
                        <Badge variant="destructive">Blocked</Badge>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            unblock(u.company.name)
                            toast(`${u.company.name} unblocked.`)
                          }}
                        >
                          <UndoIcon /> Unblock
                        </Button>
                      </>
                    ) : (
                      <Button size="sm" variant="outline" onClick={() => setBlocking(u)} aria-label={`Block ${u.company.name}`}>
                        <BanIcon /> Block
                      </Button>
                    )}
                    {reported ? (
                      <Badge variant="secondary">Reported</Badge>
                    ) : (
                      <Button size="sm" variant="ghost" onClick={() => setReporting(u)} aria-label={`Report ${u.company.name} for spam`}>
                        <FlagIcon /> Report spam
                      </Button>
                    )}
                  </div>
                </Tile>
              </li>
            )
          })}
        </ul>
      )}

      <BlockDialog unlock={blocking} onClose={() => setBlocking(null)} />
      <ReportSheet unlock={reporting} onClose={() => setReporting(null)} />
    </div>
  )
}

function BlockDialog({ unlock, onClose }: { unlock: UnlockRow | null; onClose: () => void }) {
  const { block } = useBlocking()
  const name = unlock?.company.name ?? ""
  return (
    <Dialog open={!!unlock} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-display text-h3 tracking-[-0.03em]">Block {name}?</DialogTitle>
          <DialogDescription>
            {name} will no longer find you in search and can’t open your profile again. Unblock any time from your
            privacy settings.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button
              variant="destructive"
              onClick={() => {
                block(name)
                toast(`${name} blocked.`)
              }}
            >
              Block company
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function ReportSheet({ unlock, onClose }: { unlock: UnlockRow | null; onClose: () => void }) {
  const report = useMemberStore((s) => s.report)
  const { block, isBlocked } = useBlocking()
  const [reason, setReason] = React.useState<SpamReport["reason"] | "">("")
  const [note, setNote] = React.useState("")
  const [alsoBlock, setAlsoBlock] = React.useState(true)
  const [error, setError] = React.useState<string>()
  const noteId = React.useId()
  const blockId = React.useId()
  const name = unlock?.company.name ?? ""

  function close() {
    setReason("")
    setNote("")
    setAlsoBlock(true)
    setError(undefined)
    onClose()
  }

  function submit() {
    if (!unlock) return
    if (!reason) {
      setError("Choose what happened.")
      return
    }
    report({ companyId: unlock.companyId, unlockId: unlock.id, reason, note: note.trim() || undefined })
    void reportCompany({ company: name, reason, note: note.trim() || undefined }).catch(() => {})
    if (alsoBlock && !isBlocked(name)) block(name)
    toast("Report sent. We review every one, and the recruiter never learns who sent it.")
    close()
  }

  return (
    <Sheet open={!!unlock} onOpenChange={(o) => !o && close()}>
      <SheetContent side="bottom" className="max-h-[90dvh] overflow-y-auto rounded-t-[20px]">
        <div className="mx-auto w-full max-w-lg">
          <SheetHeader>
            <SheetTitle className="font-display text-h3 tracking-[-0.03em]">Report {name}</SheetTitle>
            <SheetDescription>
              Tell us what happened. Recruiters who misuse unlocks lose their access.
            </SheetDescription>
          </SheetHeader>
          <div className="grid gap-6 px-4 pb-8">
            <div className="grid gap-2">
              <ChoiceCards
                type="single"
                aria-label="What happened"
                value={reason}
                onValueChange={(v) => {
                  setReason(v as SpamReport["reason"])
                  setError(undefined)
                }}
                options={reportReasons}
              />
              {error && <p className="text-sm text-destructive">{error}</p>}
            </div>
            <div className="grid gap-2">
              <Label htmlFor={noteId}>
                Anything else? <span className="font-normal text-fg-muted">· optional</span>
              </Label>
              <Textarea id={noteId} value={note} onChange={(e) => setNote(e.target.value)} placeholder="A sentence is plenty." />
            </div>
            {!isBlocked(name) && (
              <div className="flex items-center gap-3">
                <Checkbox id={blockId} checked={alsoBlock} onCheckedChange={(c) => setAlsoBlock(c === true)} />
                <Label htmlFor={blockId} className="font-normal text-fg-soft">
                  Also block {name}
                </Label>
              </div>
            )}
            <Button size="lg" variant="accent" onClick={submit} className="w-full sm:w-fit">
              Send report
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
