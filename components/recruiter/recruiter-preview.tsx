"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { FlaskConicalIcon } from "lucide-react"
import { toast } from "sonner"
import { showPreviewControls } from "@/components/review/preview-controls"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"
import { companyById } from "@/data/recruiters"
import { useRecruiterStore } from "@/lib/store/recruiter"

/** Preview-only controls for the recruiter side. Not part of the product. */
export function RecruiterPreview() {
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const { verification, plan, account } = useRecruiterStore()
  if (!showPreviewControls) return null

  function demoRecruiter() {
    const s = useRecruiterStore.getState()
    s.reset()
    s.signUp(
      { name: "Kiran Shah", title: "Talent Partner", email: "kiran@ledgerline.in", hiresFor: ["engineering", "product"] },
      companyById("c-ledgerline")!
    )
  }

  const act = (fn: () => void, msg?: string, href?: string) => () => {
    fn()
    setOpen(false)
    if (msg) toast(msg)
    if (href) router.push(href)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          size="sm"
          variant="outline"
          className="fixed bottom-24 left-4 z-40 bg-elevated/95 shadow-float backdrop-blur lg:right-6 lg:bottom-6 lg:left-auto"
          aria-label="Preview controls"
        >
          <FlaskConicalIcon /> Preview
        </Button>
      </PopoverTrigger>
      <PopoverContent side="top" align="end" className="w-72">
        <PopoverHeader>
          <PopoverTitle className="font-display text-lg">Recruiter preview</PopoverTitle>
          <PopoverDescription className="text-sm leading-relaxed text-fg-muted">
            Not part of the product. Jump to any recruiter state here.
          </PopoverDescription>
        </PopoverHeader>
        <div className="mt-4 grid gap-2">
          {!account && (
            <Button size="sm" variant="secondary" onClick={act(demoRecruiter, "Signed up as Kiran at Ledgerline.", "/r/search")}>
              Sign up as a demo recruiter
            </Button>
          )}
          {verification === "pending" && (
            <Button size="sm" variant="secondary" onClick={act(() => useRecruiterStore.getState().approve(), "Company verified.", "/r/search")}>
              Approve verification
            </Button>
          )}
          {account && verification === "none" && (
            <Button size="sm" variant="secondary" onClick={act(() => useRecruiterStore.getState().approve())}>
              Approve verification
            </Button>
          )}
          {verification === "verified" && !plan && (
            <Button size="sm" variant="secondary" onClick={act(() => useRecruiterStore.getState().choosePlan("growth"), "Growth plan active: 75 credits.")}>
              Give the Growth plan
            </Button>
          )}
          {verification === "verified" && (
            <Button size="sm" variant="secondary" onClick={act(() => useRecruiterStore.getState().setCredits(0), "Credits set to 0.")}>
              Set credits to 0
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={act(() => useRecruiterStore.getState().reset(), "Recruiter preview reset.", "/hire")}>
            Reset recruiter preview
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
