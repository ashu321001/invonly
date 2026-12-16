"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Field } from "@/components/onboarding/field"
import { TagPicker } from "@/components/onboarding/tag-picker"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { companies } from "@/data/companies"
import { hiringCompanies } from "@/data/recruiters"
import { useJoinStore } from "@/lib/store/join"
import { useMemberStore } from "@/lib/store/member"
import { useOnboardingStore } from "@/lib/store/onboarding"
import { useReviewStore } from "@/lib/store/review"
import { MemberHeading } from "./member-frame"
import { PauseDialog } from "./preferences-check"
import { deleteMyAccount } from "@/app/_actions/account"
import { SignOutButton } from "@/components/auth/sign-out-button"
import { clearLocalData } from "@/lib/account/apply"

const companyOptions = Array.from(new Set([...companies, ...hiringCompanies.map((c) => c.name)])).sort()

export function PrivacySettingsView() {
  const router = useRouter()
  const privacy = useOnboardingStore((s) => s.privacy)
  const searchable = useOnboardingStore((s) => s.searchable)
  const update = useOnboardingStore((s) => s.update)
  const setSearchable = useOnboardingStore((s) => s.setSearchable)
  const confirmPreferences = useOnboardingStore((s) => s.confirmPreferences)
  const { notifyUnlocks, setNotifyUnlocks } = useMemberStore()
  const [pauseOpen, setPauseOpen] = React.useState(false)

  async function deleteAccount() {
    const res = await deleteMyAccount().catch(() => null)
    if (!res || !res.ok) {
      toast(res ? res.error : "We couldn’t reach the server. Please try again.")
      return
    }
    if (res.live) {
      clearLocalData()
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full reload clears signed-in state
      window.location.assign("/?deleted=1")
      return
    }
    useOnboardingStore.getState().reset()
    useReviewStore.getState().reset()
    useMemberStore.getState().reset()
    useJoinStore.setState({ path: null, invite: null, answers: {}, step: 0, account: null })
    toast("Your account and profile have been deleted.")
    router.push("/")
  }

  return (
    <div className="grid gap-12">
      <MemberHeading eyebrow="Settings" title="Privacy.">
        <p>Who can find you, what they see before unlocking, and how to leave.</p>
      </MemberHeading>

      <Group title="Search">
        <Toggle
          label="Visible to recruiters"
          note={
            searchable
              ? "You appear in searches that match your preferences."
              : "Paused. You appear in no searches. Your profile and unlocks are kept."
          }
          checked={searchable}
          onChange={(on) => {
            if (on) {
              setSearchable(true)
              confirmPreferences()
              toast("You’re visible in search again.")
            } else {
              setPauseOpen(true)
            }
          }}
        />
        <Toggle
          label="Show my pay band before unlock"
          note="A rounded band, like ₹45–55 L. Recruiters always filter by your minimum; your current pay is never shown."
          checked={privacy.showPayBand}
          onChange={(showPayBand) => update("privacy", { showPayBand })}
        />
      </Group>

      <Group title="Blocked companies">
        <Field
          label="Companies that can never see you"
          hint="They never see you in search. Your current employer is blocked for you; add anyone in its group too."
        >
          {(p) => (
            <TagPicker
              {...p}
              value={privacy.blocked}
              onValueChange={(blocked) => update("privacy", { blocked })}
              options={companyOptions}
              itemLabel="company"
              placeholder="Search companies"
            />
          )}
        </Field>
      </Group>

      <Group title="Notifications">
        <Toggle
          label="Email me when a company unlocks me"
          note="One email per unlock, with the company, the recruiter and how they found you."
          checked={notifyUnlocks}
          onChange={setNotifyUnlocks}
        />
      </Group>

      <Group title="Leave InvOnly">
        <p className="text-[0.9375rem] leading-relaxed text-ink-soft">
          Deleting removes your profile, CV and history straight away. Companies that unlocked you keep only what they
          saw at the time.
        </p>
        <div className="flex flex-wrap gap-3">
          <SignOutButton />
          <DeleteDialog onConfirm={deleteAccount} />
        </div>
      </Group>

      <PauseDialog
        open={pauseOpen}
        onOpenChange={setPauseOpen}
        onConfirm={() => {
          setSearchable(false)
          toast("You’re paused. Recruiters can’t find you until you resume.")
        }}
      />
    </div>
  )
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  const id = React.useId()
  return (
    <section aria-labelledby={id} className="grid gap-5">
      <h2 id={id} className="border-b border-line pb-3 font-display text-h3">
        {title}
      </h2>
      {children}
    </section>
  )
}

function Toggle({ label, note, checked, onChange }: { label: string; note: string; checked: boolean; onChange: (on: boolean) => void }) {
  const id = React.useId()
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <Label htmlFor={id} className="text-[0.9375rem] font-medium">
          {label}
        </Label>
        <p id={`${id}-note`} className="mt-1 text-sm leading-relaxed text-ink-muted">
          {note}
        </p>
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onChange} aria-describedby={`${id}-note`} className="mt-0.5" />
    </div>
  )
}

function DeleteDialog({ onConfirm }: { onConfirm: () => void }) {
  const [text, setText] = React.useState("")
  const id = React.useId()
  return (
    <Dialog onOpenChange={() => setText("")}>
      <DialogTrigger asChild>
        <Button variant="destructive" className="w-fit">
          Delete my account
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-display text-h3 font-normal">Delete your account?</DialogTitle>
          <DialogDescription>This can’t be undone. You’d need to apply again to come back.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          <Label htmlFor={id} className="font-normal text-ink-soft">
            Type <span className="font-medium text-ink">DELETE</span> to confirm
          </Label>
          <Input id={id} value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" />
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">Keep my account</Button>
          </DialogClose>
          <Button variant="destructive" disabled={text.trim().toUpperCase() !== "DELETE"} onClick={onConfirm}>
            Delete for good
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
