"use client"

import * as React from "react"
import Link from "next/link"
import { BadgeCheckIcon, BanIcon, FlagIcon, UndoIcon } from "lucide-react"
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
import { MemberHeading } from "./member-frame"
import { useActivity } from "./use-activity"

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
  const [blocking, setBlocking] = React.useState<UnlockRow | null>(null)
  const [reporting, setReporting] = React.useState<UnlockRow | null>(null)

  return (
    <div className="grid gap-10">
      <MemberHeading eyebrow="Unlocks" title="Who unlocked you.">
        <p>Every company that opened your full profile, the person who did it and when. Block or report anyone.</p>
      </MemberHeading>

      <h2 className="-mb-7 text-sm text-ink-muted">Last {WINDOW_DAYS} days</h2>
      <dl className="grid grid-cols-2 gap-3">
        <div className="rounded-card border border-line bg-paper p-5">
          <dt className="text-sm text-ink-muted">Unlocks</dt>
          <dd className="mt-1 font-display text-h1 text-oxblood tabular-nums">{stats.unlocks}</dd>
        </div>
        <div className="rounded-card border border-line bg-paper p-5">
          <dt className="text-sm text-ink-muted">Card views</dt>
          <dd className="mt-1 font-display text-h1 tabular-nums">{stats.views}</dd>
        </div>
      </dl>
      <p className="-mt-6 text-sm leading-relaxed text-ink-muted">
        Views are counted, not named: a recruiter seeing your anonymous card learns nothing about you. Unlocks are
        always named.
      </p>

      {unlocks.length === 0 ? (
        <div className="rounded-card border border-dashed border-line px-6 py-10 text-center">
          <p className="font-display text-h3">No unlocks yet.</p>
          <p className="mx-auto mt-2 max-w-sm text-[0.9375rem] leading-relaxed text-ink-muted">
            When a verified recruiter unlocks you, they’ll appear here with the date, and we’ll email you.
          </p>
          <Button asChild variant="outline" className="mt-5">
            <Link href="/card">See the searches you appear in</Link>
          </Button>
        </div>
      ) : (
        <ul className="grid gap-4">
          {unlocks.map((u) => {
            const blocked = isBlocked(u.company.name)
            const reported = reports.some((r) => r.unlockId === u.id)
            return (
              <li key={u.id} className="rounded-card border border-line bg-paper p-5 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h2 className="font-display text-h3">{u.company.name}</h2>
                    <p className="mt-0.5 text-sm text-ink-muted">
                      {u.company.sector} · {u.company.stageLabel} · {u.company.size}
                    </p>
                  </div>
                  <time dateTime={u.at} className="shrink-0 text-sm text-ink-muted" title={formatDate(u.at)}>
                    {formatAgo(u.at, now)}
                  </time>
                </div>

                {u.recruiter && (
                  <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.9375rem] text-ink-soft">
                    <span className="font-medium text-ink">{u.recruiter.name}</span>
                    <span className="text-ink-muted">{u.recruiter.title}</span>
                    <span className="inline-flex items-center gap-1 text-sm text-sage">
                      <BadgeCheckIcon aria-hidden className="size-4" /> Verified recruiter
                    </span>
                  </p>
                )}
                {u.search && (
                  <p className="mt-1 text-sm text-ink-muted">
                    Found you searching for <span className="text-ink-soft">{u.search.label}</span>
                  </p>
                )}

                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4">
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
                      <FlagIcon /> Report
                    </Button>
                  )}
                </div>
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
          <DialogTitle className="font-display text-h3 font-normal">Block {name}?</DialogTitle>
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
    if (alsoBlock && !isBlocked(name)) block(name)
    toast("Report sent. We review every one, and the recruiter never learns who sent it.")
    close()
  }

  return (
    <Sheet open={!!unlock} onOpenChange={(o) => !o && close()}>
      <SheetContent side="bottom" className="max-h-[90dvh] overflow-y-auto rounded-t-[20px] bg-paper">
        <div className="mx-auto w-full max-w-lg">
          <SheetHeader>
            <SheetTitle className="font-display text-h3 font-normal">Report {name}</SheetTitle>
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
                Anything else? <span className="font-normal text-ink-muted">· optional</span>
              </Label>
              <Textarea id={noteId} value={note} onChange={(e) => setNote(e.target.value)} placeholder="A sentence is plenty." />
            </div>
            {!isBlocked(name) && (
              <div className="flex items-center gap-3">
                <Checkbox id={blockId} checked={alsoBlock} onCheckedChange={(c) => setAlsoBlock(c === true)} />
                <Label htmlFor={blockId} className="font-normal text-ink-soft">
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
