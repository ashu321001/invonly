"use client"

import * as React from "react"
import { toast } from "sonner"
import { RotateCcwIcon } from "lucide-react"
import { MembershipCard } from "@/components/brand/membership-card"
import { ChoiceCards } from "@/components/brand/choice-card"
import { Stagger, StaggerItem } from "@/components/motion/fade-in"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

export function MembershipCardDemo() {
  const [key, setKey] = React.useState(0)
  return (
    <div className="flex flex-col items-center gap-8">
      <MembershipCard
        key={key}
        name="Ananya Rao"
        memberNo={42}
        since="2026-12-01"
        city="Bengaluru"
      />
      <Button variant="ghost" size="sm" onClick={() => setKey((k) => k + 1)}>
        <RotateCcwIcon /> Replay reveal
      </Button>
    </div>
  )
}

export function FormDemo() {
  return (
    <div className="grid gap-6">
      <div className="grid gap-2">
        <Label htmlFor="d-email">Work email</Label>
        <Input id="d-email" type="email" placeholder="you@company.com" />
        <p className="text-sm text-ink-muted">Used once to confirm where you work. Never shared.</p>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="d-invite">Invite code</Label>
        <Input
          id="d-invite"
          defaultValue="IO-7K2M"
          aria-invalid
          className="tracking-[0.2em] uppercase"
        />
        <p className="text-sm text-destructive">That code has already been used.</p>
      </div>
      <div className="grid gap-2">
        <Label>Notice period</Label>
        <Select defaultValue="60">
          <SelectTrigger>
            <SelectValue placeholder="Choose one" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="0">Serving notice / immediate</SelectItem>
            <SelectItem value="30">30 days</SelectItem>
            <SelectItem value="60">60 days</SelectItem>
            <SelectItem value="90">90 days</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="d-why">Why are you open to moving?</Label>
        <Textarea
          id="d-why"
          placeholder="A sentence or two is plenty."
          defaultValue="I want to own a product area end to end, not just a feature."
        />
      </div>
      <div className="grid gap-4">
        <label className="flex items-start gap-3">
          <Checkbox className="mt-0.5" />
          <span className="text-[0.9375rem] leading-relaxed text-ink-soft">
            Show my expected pay band before a recruiter unlocks me.
          </span>
        </label>
        <label className="flex items-center justify-between gap-4">
          <span className="text-[0.9375rem] text-ink-soft">Email me when a company unlocks me</span>
          <Switch defaultChecked />
        </label>
      </div>
      <RadioGroup defaultValue="open" className="gap-3">
        {[
          ["active", "Actively looking"],
          ["open", "Open to the right role"],
          ["closed", "Not looking right now"],
        ].map(([v, l]) => (
          <label key={v} className="flex items-center gap-3 text-[0.9375rem] text-ink-soft">
            <RadioGroupItem value={v} /> {l}
          </label>
        ))}
      </RadioGroup>
    </div>
  )
}

export function ChoiceDemo() {
  const [status, setStatus] = React.useState("open")
  const [cities, setCities] = React.useState<string[]>(["bengaluru"])
  return (
    <div className="grid gap-8">
      <div className="grid gap-3">
        <p className="text-sm font-medium text-ink">Where are you in your search?</p>
        <ChoiceCards
          type="single"
          aria-label="Search status"
          value={status}
          onValueChange={setStatus}
          options={[
            {
              value: "active",
              label: "Actively looking",
              description: "You'd like to move in the next three months.",
            },
            {
              value: "open",
              label: "Open to the right role",
              description: "Happy where you are, but would talk for something special.",
            },
            {
              value: "closed",
              label: "Just exploring",
              description: "Curious about the market. You’ll only appear for strong matches.",
            },
          ]}
        />
      </div>
      <div className="grid gap-3">
        <p className="text-sm font-medium text-ink">
          Cities you’d work in <span className="font-normal text-ink-muted">· up to 3</span>
        </p>
        <ChoiceCards
          type="multiple"
          layout="chips"
          max={3}
          aria-label="Preferred cities"
          value={cities}
          onValueChange={setCities}
          options={[
            { value: "bengaluru", label: "Bengaluru" },
            { value: "gurgaon", label: "Gurgaon" },
            { value: "mumbai", label: "Mumbai" },
            { value: "hyderabad", label: "Hyderabad" },
            { value: "pune", label: "Pune" },
            { value: "remote", label: "Remote (India)" },
          ]}
        />
      </div>
    </div>
  )
}

export function OverlayDemo() {
  const [progress, setProgress] = React.useState(33)
  return (
    <div className="grid gap-8">
      <div className="flex flex-wrap gap-3">
        <Button
          variant="outline"
          onClick={() => toast("Saved. You can pick up where you left off.")}
        >
          Show toast
        </Button>

        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">Block a company</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-display text-h3 font-normal">
                Block Ledgerline?
              </DialogTitle>
              <DialogDescription>
                Ledgerline will no longer find you in search, and can’t open your profile again.
                You can unblock them any time from your privacy settings.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="ghost">Cancel</Button>
              </DialogClose>
              <DialogClose asChild>
                <Button variant="destructive">Block company</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline">Report an unlock</Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="rounded-t-[20px] bg-paper">
            <SheetHeader>
              <SheetTitle className="font-display text-h3 font-normal">Report this unlock</SheetTitle>
              <SheetDescription>
                Tell us what happened. We review every report, and the recruiter never learns who sent it.
              </SheetDescription>
            </SheetHeader>
            <div className="px-4 pb-8">
              <ChoiceCards
                type="multiple"
                layout="chips"
                aria-label="Reasons"
                options={[
                  { value: "spam", label: "Mass messages" },
                  { value: "mismatch", label: "Nothing like my preferences" },
                  { value: "agency", label: "An agency, not the company" },
                  { value: "other", label: "Something else" },
                ]}
              />
            </div>
          </SheetContent>
        </Sheet>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost">Hover me</Button>
          </TooltipTrigger>
          <TooltipContent>Recruiters never see your name until they unlock you.</TooltipContent>
        </Tooltip>
      </div>

      <div className="grid gap-3">
        <div className="flex items-baseline justify-between text-sm">
          <span className="text-ink-soft">Step 2 of 7 · Current job</span>
          <span className="text-ink-muted tabular-nums">{progress}%</span>
        </div>
        <Progress value={progress} />
        <div className="flex gap-2">
          <Button size="sm" variant="ghost" onClick={() => setProgress((p) => Math.max(0, p - 17))}>
            Back
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setProgress((p) => Math.min(100, p + 17))}>
            Next step
          </Button>
        </div>
      </div>
    </div>
  )
}

export function MotionDemo() {
  const [key, setKey] = React.useState(0)
  return (
    <div className="grid gap-6">
      <Stagger key={key} className="grid gap-3">
        {[
          ["Ledgerline", "14 Dec"],
          ["Northstar Cloud", "9 Dec"],
          ["Quill Labs", "3 Dec"],
        ].map(([r, when]) => (
          <StaggerItem
            key={r}
            className="flex items-center justify-between rounded-card border border-line bg-paper px-5 py-4"
          >
            <span className="font-display text-lg">{r}</span>
            <span className="text-sm text-ink-muted">Unlocked {when}</span>
          </StaggerItem>
        ))}
      </Stagger>
      <div>
        <Button variant="ghost" size="sm" onClick={() => setKey((k) => k + 1)}>
          <RotateCcwIcon /> Replay
        </Button>
      </div>
    </div>
  )
}
