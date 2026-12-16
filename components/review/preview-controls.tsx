"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { FlaskConicalIcon } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"
import { sampleAccount, sampleProfile } from "@/data/sample-member"
import { decisionHref, type Decision } from "@/lib/review"
import { useJoinStore } from "@/lib/store/join"
import { useOnboardingStore } from "@/lib/store/onboarding"
import { useMemberStore } from "@/lib/store/member"
import { useReviewStore } from "@/lib/store/review"
import { cn } from "@/lib/utils"

/** Shown locally and on Vercel preview links; never on production. */
export const showPreviewControls = process.env.NEXT_PUBLIC_VERCEL_ENV !== "production"

const outcomes: { decision: Decision; label: string }[] = [
  { decision: "accepted", label: "Accepted" },
  { decision: "waitlist", label: "Waitlist" },
  { decision: "not_now", label: "Not now" },
]

/**
 * Phase 1 has no reviewers, so nobody can make a decision. This pill lets
 * anyone looking at a preview jump to each state.
 */
export function PreviewControls({ area = "review" }: { area?: "review" | "member" }) {
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const submittedAt = useOnboardingStore((s) => s.submittedAt)
  const loadSample = useOnboardingStore((s) => s.loadSample)
  const saveAccount = useJoinStore((s) => s.saveAccount)
  const { verification, verify, decide, reset } = useReviewStore()
  const searchable = useOnboardingStore((s) => s.searchable)
  const { demoNoActivity, setDemoNoActivity } = useMemberStore()

  if (!showPreviewControls) return null

  function ensureMember() {
    if (!submittedAt) {
      loadSample(sampleProfile, 20)
      saveAccount(sampleAccount)
      useJoinStore.getState().setLeadId(null)
    }
  }

  function go(href: string) {
    setOpen(false)
    router.push(href)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          size="sm"
          variant="outline"
          className={cn(
            "fixed left-4 z-40 bg-paper/95 shadow-float backdrop-blur",
            area === "member" ? "bottom-24 lg:right-6 lg:bottom-6 lg:left-auto" : "bottom-4"
          )}
          aria-label="Preview controls"
        >
          <FlaskConicalIcon /> Preview
        </Button>
      </PopoverTrigger>
      <PopoverContent side="top" align="start" className="w-72 bg-paper">
        <PopoverHeader>
          <PopoverTitle className="font-display text-lg font-normal">Preview controls</PopoverTitle>
          <PopoverDescription className="text-sm leading-relaxed text-ink-muted">
            Not part of the product. There are no reviewers yet, so jump to any state here.
          </PopoverDescription>
        </PopoverHeader>

        <div className="mt-4 grid gap-2">
          {area === "member" && (
            <>
              <p className="text-xs text-ink-muted">Member area</p>
              <div className="grid gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    useOnboardingStore.setState({
                      preferencesUpdatedAt: new Date(Date.now() - 35 * 86_400_000 - 3_600_000).toISOString(),
                      searchable: true,
                    })
                    go("/home")
                  }}
                >
                  Preferences 35 days old
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    useOnboardingStore.setState({ searchable: !searchable })
                    setOpen(false)
                  }}
                >
                  {searchable ? "Hide from search" : "Show in search"}
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setDemoNoActivity(!demoNoActivity)
                    setOpen(false)
                  }}
                >
                  {demoNoActivity ? "Show sample activity" : "No activity yet"}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    useMemberStore.getState().reset()
                    useOnboardingStore.setState({ preferencesUpdatedAt: new Date().toISOString(), searchable: true })
                    toast("Member preview reset.")
                    go("/home")
                  }}
                >
                  Reset member preview
                </Button>
              </div>
              <p className="mt-3 text-xs text-ink-muted">Decision</p>
            </>
          )}
          {area === "review" && <p className="text-xs text-ink-muted">Decision</p>}
          <div className="grid grid-cols-3 gap-2">
            {outcomes.map((o) => (
              <Button
                key={o.decision}
                size="sm"
                variant="secondary"
                className="px-2"
                onClick={() => {
                  ensureMember()
                  if (!verification) verify({ kind: "work", domain: "razorpay.com" })
                  decide(o.decision)
                  go(decisionHref[o.decision])
                }}
              >
                {o.label}
              </Button>
            ))}
          </div>

          <p className="mt-3 text-xs text-ink-muted">Steps</p>
          <div className="grid grid-cols-2 gap-2">
            <Button size="sm" variant="outline" onClick={() => {
                ensureMember()
                go("/verify")
              }}>
              Verify
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                ensureMember()
                if (!verification) verify({ kind: "work", domain: "razorpay.com" })
                useReviewStore.getState().clearDecision()
                go("/review")
              }}
            >
              In review
            </Button>
          </div>

          <Button
            size="sm"
            variant="ghost"
            className="mt-2"
            onClick={() => {
              reset()
              setOpen(false)
              toast("Verification and decision cleared.")
              router.push("/verify")
            }}
          >
            Reset verification
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
