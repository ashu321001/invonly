"use client"

import * as React from "react"
import { CheckIcon, PauseIcon, SlidersHorizontalIcon } from "lucide-react"
import { toast } from "sonner"
import { ChoiceCards } from "@/components/brand/choice-card"
import { Field, FieldGroup } from "@/components/onboarding/field"
import { PayInput } from "@/components/onboarding/pay-input"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { PREFERENCES_HIDDEN_DAYS, type Freshness } from "@/lib/matching"
import { useOnboardingStore } from "@/lib/store/onboarding"

export const CITY_OPTIONS = ["Bengaluru", "Gurgaon", "Delhi", "Noida", "Mumbai", "Hyderabad", "Pune", "Remote (India)"]

/**
 * The 30-day health check: one tap to confirm, pause, or update the two
 * things that go stale fastest (pay and cities).
 */
export function PreferencesCheck({ freshness }: { freshness: Freshness }) {
  const confirm = useOnboardingStore((s) => s.confirmPreferences)
  const setSearchable = useOnboardingStore((s) => s.setSearchable)
  const [pauseOpen, setPauseOpen] = React.useState(false)
  const [updateOpen, setUpdateOpen] = React.useState(false)
  const stale = freshness.state === "stale"

  return (
    <section
      aria-labelledby="check-heading"
      className="rounded-card border border-oxblood/30 bg-paper p-6 shadow-card"
    >
      <p className="text-eyebrow font-medium text-oxblood uppercase">Preferences check</p>
      <h2 id="check-heading" className="mt-3 font-display text-h3">
        {stale ? "You’re hidden until you confirm." : "Still looking?"}
      </h2>
      <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-soft">
        You last confirmed your preferences {freshness.days} days ago.{" "}
        {stale
          ? `After ${PREFERENCES_HIDDEN_DAYS} days we take members out of search, so recruiters only see people who are really looking.`
          : "A quick yes keeps you in search, and keeps the pool honest for everyone."}
      </p>

      <div className="mt-5 grid gap-2 sm:grid-cols-3">
        <Button
          variant="accent"
          onClick={() => {
            confirm()
            toast("Thanks. You’re confirmed for another 30 days.")
          }}
        >
          <CheckIcon /> Still looking
        </Button>
        <Button variant="outline" onClick={() => setUpdateOpen(true)}>
          <SlidersHorizontalIcon /> Update pay or city
        </Button>
        <Button variant="ghost" onClick={() => setPauseOpen(true)}>
          <PauseIcon /> Not looking
        </Button>
      </div>

      <PauseDialog
        open={pauseOpen}
        onOpenChange={setPauseOpen}
        onConfirm={() => {
          setSearchable(false)
          confirm()
          toast("You’re paused. Recruiters can’t find you until you resume.")
        }}
      />
      <UpdateSheet open={updateOpen} onOpenChange={setUpdateOpen} />
    </section>
  )
}

export function PauseDialog({
  open,
  onOpenChange,
  onConfirm,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-display text-h3 font-normal">Pause your search?</DialogTitle>
          <DialogDescription>
            You’ll disappear from every recruiter search straight away. Companies that already unlocked you keep what
            they saw. Resume any time, in one tap.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">Keep me visible</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button onClick={onConfirm}>Pause my search</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** Quick edit of expected pay, minimum pay and cities. Saving confirms preferences. */
export function UpdateSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const expectations = useOnboardingStore((s) => s.expectations)
  const cities = useOnboardingStore((s) => s.preferences.cities)
  const update = useOnboardingStore((s) => s.update)
  const [expected, setExpected] = React.useState(expectations.expected)
  const [minimum, setMinimum] = React.useState(expectations.minimum)
  const [picked, setPicked] = React.useState(cities)
  const [errors, setErrors] = React.useState<{ expected?: string; minimum?: string; cities?: string }>({})

  function onOpen(next: boolean) {
    if (next) {
      setExpected(expectations.expected)
      setMinimum(expectations.minimum)
      setPicked(cities)
      setErrors({})
    }
    onOpenChange(next)
  }

  function save() {
    const e: typeof errors = {}
    if (!expected) e.expected = "Add the pay you’re aiming for."
    if (!minimum) e.minimum = "Add the least you’d move for."
    else if (expected && minimum > expected) e.minimum = "Your minimum can’t be above your target."
    if (!picked.length) e.cities = "Pick at least one city."
    setErrors(e)
    if (Object.keys(e).length) return
    update("expectations", { expected, minimum })
    update("preferences", { cities: picked })
    onOpenChange(false)
    toast("Updated. Your searches reflect this straight away.")
  }

  return (
    <Sheet open={open} onOpenChange={onOpen}>
      <SheetContent side="bottom" className="max-h-[90dvh] overflow-y-auto rounded-t-[20px] bg-paper">
        <div className="mx-auto w-full max-w-lg">
          <SheetHeader>
            <SheetTitle className="font-display text-h3 font-normal">Update pay or city</SheetTitle>
            <SheetDescription>Recruiters filter by these. Saving also confirms your preferences.</SheetDescription>
          </SheetHeader>
          <div className="grid gap-6 px-4 pb-8">
            <div className="grid gap-6 sm:grid-cols-2">
              <Field label="Expected pay" error={errors.expected} hint="Fixed, per year">
                {(p) => <PayInput {...p} value={expected} onValueChange={setExpected} />}
              </Field>
              <Field label="Minimum" error={errors.minimum} hint="The least you’d move for">
                {(p) => <PayInput {...p} value={minimum} onValueChange={setMinimum} />}
              </Field>
            </div>
            <FieldGroup label="Cities" hint="Up to 3" error={errors.cities}>
              <ChoiceCards
                type="multiple"
                layout="chips"
                max={3}
                aria-label="Cities"
                value={picked}
                onValueChange={setPicked}
                options={CITY_OPTIONS.map((c) => ({ value: c, label: c }))}
              />
            </FieldGroup>
            <Button size="lg" onClick={save} className="w-full sm:w-fit">
              Save and confirm
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
