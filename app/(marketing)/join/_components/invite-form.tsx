"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { AnimatePresence, motion } from "motion/react"
import { ArrowRightIcon, Loader2Icon } from "lucide-react"
import { Eyebrow } from "@/components/brand/eyebrow"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { DEMO_INVITE_CODE, findInvite, inviteCodeBody } from "@/data/invites"
import { formatMonth } from "@/lib/format"
import { transition } from "@/lib/motion"
import { useJoinHydrated, useJoinStore } from "@/lib/store/join"
import { checkInviteCode } from "@/app/_actions/invites"
import type { Invite } from "@/types"

const noop = () => () => {}

type Status = { kind: "idle" } | { kind: "checking" } | { kind: "error"; message: string }

export function InviteForm() {
  const router = useRouter()
  const hydrated = useJoinHydrated()
  const { path, invite, acceptInvite, applyWithoutInvite } = useJoinStore()
  // A shared link like /join?code=IO-AB12 fills in the code until they type
  const shared = React.useSyncExternalStore(
    noop,
    () => inviteCodeBody(new URLSearchParams(window.location.search).get("code") ?? ""),
    () => ""
  )
  const [typed, setCode] = React.useState<string | null>(null)
  const code = typed ?? shared
  const [status, setStatus] = React.useState<Status>({ kind: "idle" })
  const [editing, setEditing] = React.useState(false)
  const inputId = React.useId()
  const errorId = React.useId()

  const accepted = hydrated && path === "invite" && invite && !editing

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (code.length < 4) {
      setStatus({ kind: "error", message: "Invite codes have four characters after IO-." })
      return
    }
    setStatus({ kind: "checking" })
    const res = await checkInviteCode(`IO-${code}`).catch(() => null)
    let found: Invite | undefined
    if (res?.ok && res.live) {
      found = res.status === "unknown" || !res.inviter ? undefined : { code: `IO-${code}`, status: res.status, inviter: res.inviter }
    } else {
      await new Promise((r) => setTimeout(r, 500)) // demo codes, checked in the browser
      found = findInvite(`IO-${code}`)
    }
    if (!found) {
      setStatus({
        kind: "error",
        message: "We don’t recognise that code. Check for typos, or request an invite below.",
      })
    } else if (found.status === "used") {
      setStatus({ kind: "error", message: "That code has already been used. Each invite works once." })
    } else {
      acceptInvite(found)
      setEditing(false)
      setStatus({ kind: "idle" })
    }
  }

  function requestInvite() {
    applyWithoutInvite()
    router.push("/join/eligibility")
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      {accepted ? (
        <motion.section
          key="accepted"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0, transition: transition.base }}
          exit={{ opacity: 0, transition: transition.fast }}
        >
          <Eyebrow rule tone="accent">
            Invite accepted
          </Eyebrow>
          <h1 className="mt-6 font-display text-h1">
            {invite.inviter.name} <em className="italic">invited you.</em>
          </h1>
          <p className="mt-3 text-ink-muted">
            {invite.inviter.role} · member since {formatMonth(invite.inviter.memberSince)}
          </p>
          <p className="mt-8 text-lede text-ink-soft">
            Next, three quick questions to check InvOnly is right for you. It takes under a minute.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Button size="lg" onClick={() => router.push("/join/eligibility")}>
              Continue <ArrowRightIcon />
            </Button>
            <Button
              size="lg"
              variant="ghost"
              onClick={() => {
                setEditing(true)
                setCode("")
              }}
            >
              Use a different code
            </Button>
          </div>
        </motion.section>
      ) : (
        <motion.section
          key="form"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0, transition: transition.base }}
          exit={{ opacity: 0, transition: transition.fast }}
        >
          <Eyebrow rule>By invitation</Eyebrow>
          <h1 className="mt-6 font-display text-h1">Enter your invite code.</h1>
          <p className="mt-4 text-lede text-ink-soft">
            Invites come from existing members. You’ll find the code in their message.
          </p>

          <form onSubmit={onSubmit} className="mt-10 grid gap-3" noValidate>
            <Label htmlFor={inputId}>Invite code</Label>
            <div className="relative">
              <span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 left-4 flex items-center font-display text-2xl tracking-[0.18em] text-ink-muted"
              >
                IO-
              </span>
              <Input
                id={inputId}
                value={code}
                onChange={(e) => {
                  setCode(inviteCodeBody(e.target.value))
                  if (status.kind === "error") setStatus({ kind: "idle" })
                }}
                placeholder="XXXX"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                aria-invalid={status.kind === "error" || undefined}
                aria-describedby={status.kind === "error" ? errorId : undefined}
                className="h-14 pl-[3.75rem] font-display text-2xl tracking-[0.18em] placeholder:text-ink-muted/40"
              />
            </div>
            <AnimatePresence initial={false}>
              {status.kind === "error" && (
                <motion.p
                  id={errorId}
                  role="alert"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="text-sm text-destructive"
                >
                  {status.message}
                </motion.p>
              )}
            </AnimatePresence>
            <Button type="submit" size="lg" className="mt-3 sm:w-fit" disabled={status.kind === "checking"}>
              {status.kind === "checking" ? (
                <>
                  <Loader2Icon className="animate-spin" /> Checking
                </>
              ) : (
                "Continue"
              )}
            </Button>
          </form>

          <div className="my-12 flex items-center gap-4 text-eyebrow text-ink-muted uppercase">
            <span className="h-px flex-1 bg-line" />
            or
            <span className="h-px flex-1 bg-line" />
          </div>

          <div>
            <h2 className="font-display text-h3">No code? Request an invite.</h2>
            <p className="mt-2 leading-relaxed text-ink-soft">
              Answer three questions and create a profile. A person on our team reviews every
              request, usually within 72 hours.
            </p>
            <Button variant="outline" size="lg" className="mt-6" onClick={requestInvite}>
              Request an invite <ArrowRightIcon />
            </Button>
          </div>

          <p className="mt-12 rounded-input border border-dashed border-ink/20 px-4 py-3 text-sm text-ink-muted">
            Preview: try <span className="font-medium text-ink">{DEMO_INVITE_CODE}</span> for a working
            invite, or <span className="font-medium text-ink">IO-7K2M</span> to see a used one.
          </p>
        </motion.section>
      )}
    </AnimatePresence>
  )
}
