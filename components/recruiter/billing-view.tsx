"use client"

import * as React from "react"
import { CheckIcon, CoinsIcon } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { creditPacks, formatRupees, planById, plans } from "@/data/plans"
import { formatDate } from "@/lib/format"
import { useRecruiterStore } from "@/lib/store/recruiter"
import { Textarea } from "@/components/ui/textarea"
import { requestCredits } from "@/app/_actions/recruit"
import { cn } from "@/lib/utils"
import type { Plan } from "@/types/recruiter"

const kindLabel = { grant: "Monthly credits", purchase: "Credit pack", unlock: "Unlock", refund: "Refund" } as const

type Checkout = { kind: "plan"; plan: Plan } | { kind: "pack"; credits: number; price: number }

export function BillingView() {
  const live = useRecruiterStore((s) => s.live)
  return live ? <LiveCredits /> : <DemoBilling />
}

function LiveCredits() {
  const { credits, unlocks } = useRecruiterStore()
  const [note, setNote] = React.useState("")
  const [sent, setSent] = React.useState(false)
  const [busy, setBusy] = React.useState(false)
  async function ask() {
    setBusy(true)
    const res = await requestCredits(note)
    setBusy(false)
    if (!res.ok) return toast(res.error)
    setSent(true)
    toast("Request sent. We’ll top up your credits shortly.")
  }
  return (
    <div className="grid max-w-3xl gap-8">
      <header>
        <p className="text-sm font-semibold text-lime">Credits</p>
        <h1 className="mt-2 font-display text-h1">Free during early access.</h1>
        <p className="mt-2 max-w-prose text-fg-soft">
          Posting jobs is free, and people who apply come with their contact details. Credits are only for unlocking people
          you find in search: 1 credit per person, and unlocking the same person again is free.
        </p>
      </header>
      <section className="panel grid gap-6 rounded-[22px] p-6 sm:grid-cols-2">
        <div>
          <p className="text-sm text-fg-muted">Balance</p>
          <p className="mt-1 flex items-center gap-2 font-display text-[2.5rem] leading-none tracking-[-0.04em] tabular-nums">
            <CoinsIcon aria-hidden className="size-7 text-lime" /> {credits}
          </p>
          <p className="mt-1 text-sm text-fg-muted">credits</p>
        </div>
        <div>
          <p className="text-sm text-fg-muted">Unlocked so far</p>
          <p className="mt-1 font-display text-[2.5rem] leading-none tracking-[-0.04em] tabular-nums">{unlocks.length}</p>
          <p className="mt-1 text-sm text-fg-muted">{unlocks.length === 1 ? "person" : "people"}</p>
        </div>
      </section>
      <section className="panel grid gap-3 rounded-[22px] p-6" aria-labelledby="more-h">
        <h2 id="more-h" className="font-display text-h3">Need more credits?</h2>
        <p className="text-sm text-fg-soft">Tell us roughly how many people you’re hiring. Paid packs come later; early-access companies get a head start.</p>
        <Textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={500} placeholder="e.g. Hiring 4 backend engineers this quarter" aria-label="What you’re hiring for" />
        <Button className="w-fit" disabled={busy || sent} onClick={ask}>
          {sent ? <><CheckIcon /> Request sent</> : "Request more credits"}
        </Button>
      </section>
    </div>
  )
}

function DemoBilling() {
  const { plan, credits, transactions, choosePlan, buyCredits, unlocks } = useRecruiterStore()
  const [checkout, setCheckout] = React.useState<Checkout | null>(null)
  const [paying, setPaying] = React.useState(false)
  const current = plan ? planById(plan) : null

  async function pay() {
    if (!checkout) return
    setPaying(true)
    await new Promise((r) => setTimeout(r, 900))
    setPaying(false)
    if (checkout.kind === "plan") {
      choosePlan(checkout.plan)
      toast(`${planById(checkout.plan).name} plan active. Credits added.`)
    } else {
      buyCredits(checkout.credits)
      toast(`${checkout.credits} credits added.`)
    }
    setCheckout(null)
  }

  return (
    <div className="grid gap-8">
      <header>
        <p className="text-sm font-semibold text-lime">Credits &amp; plan</p>
        <h1 className="mt-2 font-display text-h1">Search free. Pay to unlock.</h1>
        <p className="mt-2 max-w-prose text-fg-soft">One credit unlocks one person’s email, phone and CV. Unlocking them again within 12 months is free.</p>
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        <section className="panel rounded-2xl p-5">
          <p className="text-sm text-fg-muted">Balance</p>
          <p className="mt-1 flex items-center gap-2 font-display text-h1 tracking-[-0.04em] tabular-nums">
            <CoinsIcon aria-hidden className="size-7 text-lime" /> {credits}
          </p>
          <p className="text-sm text-fg-muted">credits</p>
        </section>
        <section className="panel rounded-2xl p-5">
          <p className="text-sm text-fg-muted">Plan</p>
          <p className="mt-1 font-display text-h2 tracking-[-0.035em]">{current ? current.name : "No plan yet"}</p>
          <p className="text-sm text-fg-muted">
            {current?.price ? `${formatRupees(current.price)} / month · ${current.creditsPerMonth} credits a month` : "Searching is free. Pick a plan to unlock."}
          </p>
        </section>
        <section className="panel rounded-2xl p-5">
          <p className="text-sm text-fg-muted">Unlocked so far</p>
          <p className="mt-1 font-display text-h1 tracking-[-0.04em] tabular-nums">{unlocks.length}</p>
          <p className="text-sm text-fg-muted">people</p>
        </section>
      </div>

      <section aria-labelledby="plans-h">
        <h2 id="plans-h" className="font-display text-h3">{plan ? "Change plan" : "Choose a plan"}</h2>
        <ul className="mt-4 grid gap-4 lg:grid-cols-3">
          {plans.map((p) => {
            const isCurrent = p.id === plan
            return (
              <li key={p.id} className={cn("panel flex flex-col rounded-[22px] p-6", p.id === "growth" && !plan && "border-lime/50 shadow-glow", isCurrent && "border-positive/40")}>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-2xl tracking-[-0.03em]">{p.name}</h3>
                  {isCurrent && <span className="rounded-full bg-positive/10 px-2 py-0.5 text-xs font-medium text-positive">Current</span>}
                </div>
                <p className="mt-1 text-sm text-fg-muted">{p.blurb}</p>
                <p className="mt-5 font-display text-h2 tracking-[-0.04em]">
                  {p.price ? formatRupees(p.price) : "Let’s talk"}
                  {p.price && <span className="text-base font-normal text-fg-muted"> / month</span>}
                </p>
                <ul className="mt-5 grid flex-1 gap-2 text-sm">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-fg-soft">
                      <CheckIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-lime" /> {f}
                    </li>
                  ))}
                </ul>
                {p.price ? (
                  <Button className="mt-6" variant={isCurrent ? "outline" : "default"} disabled={isCurrent} onClick={() => setCheckout({ kind: "plan", plan: p.id })}>
                    {isCurrent ? "Your plan" : `Choose ${p.name}`}
                  </Button>
                ) : (
                  <Button className="mt-6" variant="outline" onClick={() => toast("Preview: this would open a conversation with our team.")}>
                    Contact us
                  </Button>
                )}
              </li>
            )
          })}
        </ul>
      </section>

      <section aria-labelledby="packs-h">
        <h2 id="packs-h" className="font-display text-h3">Credit packs</h2>
        <p className="mt-1 text-sm text-fg-muted">{plan ? "Top up any time. Packs don’t expire for 12 months." : "Available once you have a plan."}</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {creditPacks.map((c) => (
            <li key={c.credits} className="panel flex items-center justify-between gap-4 rounded-2xl p-5">
              <div>
                <p className="font-display text-xl tracking-[-0.03em]">{c.credits} credits</p>
                <p className="text-sm text-fg-muted">
                  {formatRupees(c.price)} · {formatRupees(Math.round(c.price / c.credits))} per unlock
                </p>
              </div>
              <Button variant="outline" disabled={!plan} onClick={() => setCheckout({ kind: "pack", ...c })}>
                Buy
              </Button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="history-h">
        <h2 id="history-h" className="font-display text-h3">Credit history</h2>
        {transactions.length === 0 ? (
          <p className="mt-2 text-sm text-fg-muted">Nothing yet.</p>
        ) : (
          <div className="panel mt-4 overflow-hidden rounded-2xl">
            <table className="w-full text-sm">
              <thead className="border-b border-hairline text-left text-xs text-fg-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">What</th>
                  <th className="px-4 py-3 text-right font-medium">Credits</th>
                </tr>
              </thead>
              <tbody>
                {transactions.slice(0, 25).map((t) => (
                  <tr key={t.id} className="border-b border-hairline last:border-0">
                    <td className="px-4 py-3 text-fg-muted">{formatDate(t.at)}</td>
                    <td className="px-4 py-3">{kindLabel[t.kind]}</td>
                    <td className={cn("px-4 py-3 text-right font-semibold tabular-nums", t.amount > 0 ? "text-positive" : "text-fg-soft")}>
                      {t.amount > 0 ? `+${t.amount}` : t.amount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-3 text-xs text-fg-muted">Prices exclude GST. Invoices are emailed to your account admin.</p>
      </section>

      <Dialog open={checkout !== null} onOpenChange={(o) => !o && setCheckout(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-display text-h3">
              {checkout?.kind === "plan" ? `${planById(checkout.plan).name} plan` : `${checkout?.credits} credits`}
            </DialogTitle>
            <DialogDescription>
              {checkout?.kind === "plan"
                ? `${formatRupees(planById(checkout.plan).price ?? 0)} a month plus GST, ${planById(checkout.plan).creditsPerMonth} credits each month. Cancel any time.`
                : checkout
                  ? `${formatRupees(checkout.price)} plus GST, one time.`
                  : ""}
            </DialogDescription>
          </DialogHeader>
          <p className="rounded-xl border border-dashed border-hairline-strong p-3 text-sm text-fg-muted">
            Preview: payment is simulated. No card details are collected in this version.
          </p>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="ghost">Cancel</Button>
            </DialogClose>
            <Button onClick={() => void pay()} disabled={paying}>
              {paying ? "Confirming…" : "Confirm"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
