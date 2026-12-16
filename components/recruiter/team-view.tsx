"use client"

import * as React from "react"
import { UserPlusIcon, XIcon } from "lucide-react"
import { toast } from "sonner"
import { Avatar } from "@/components/brand/profile-card"
import { Field } from "@/components/onboarding/field"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { planById } from "@/data/plans"
import { isPersonalDomain } from "@/lib/review"
import { ME_RECRUITER, useRecruiterStore } from "@/lib/store/recruiter"

export function TeamView() {
  const { team, company, plan, invite, removeMember } = useRecruiterStore()
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [errors, setErrors] = React.useState<{ name?: string; email?: string }>({})
  const seats = plan ? planById(plan).seats : 1

  function add() {
    const e: typeof errors = {}
    const value = email.trim().toLowerCase()
    const domain = value.split("@")[1] ?? ""
    if (!name.trim()) e.name = "Add their name."
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) e.email = "Enter a full email address."
    else if (isPersonalDomain(domain) || domain !== company?.domain) e.email = `Use a ${company?.domain} address. Only your verified company can join.`
    else if (team.some((m) => m.email === value)) e.email = "They’re already on the team."
    setErrors(e)
    if (Object.keys(e).length) return
    invite(name.trim(), value)
    toast(`Invite sent to ${value}.`)
    setName("")
    setEmail("")
  }

  return (
    <div className="grid gap-8">
      <header>
        <p className="text-sm font-semibold text-lime">Team</p>
        <h1 className="mt-2 font-display text-h1">Hire together.</h1>
        <p className="mt-2 max-w-prose text-fg-soft">
          Your team shares credits, saved searches and one pipeline, so nobody unlocks or messages the same person twice.
        </p>
      </header>

      <section className="panel rounded-2xl p-5" aria-labelledby="members-h">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="members-h" className="font-semibold">Members</h2>
          <p className="text-sm text-fg-muted">
            {team.length} of {seats ?? "unlimited"} {seats === 1 ? "seat" : "seats"}
          </p>
        </div>
        <ul className="mt-4 divide-y divide-hairline">
          {team.map((m) => (
            <li key={m.id} className="flex items-center gap-3 py-3">
              <Avatar name={m.name} className="size-9 text-sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">
                  {m.name} {m.id === ME_RECRUITER && <span className="text-sm text-fg-muted">(you)</span>}
                </p>
                <p className="truncate text-sm text-fg-muted">{m.email}</p>
              </div>
              <span className={m.status === "invited" ? "text-xs text-warn" : "text-xs text-fg-muted"}>
                {m.status === "invited" ? "Invited" : m.role === "admin" ? "Admin" : "Recruiter"}
              </span>
              {m.id !== ME_RECRUITER && (
                <Button variant="ghost" size="icon-sm" aria-label={`Remove ${m.name}`} onClick={() => removeMember(m.id)}>
                  <XIcon />
                </Button>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="panel rounded-2xl p-5" aria-labelledby="invite-h">
        <h2 id="invite-h" className="font-semibold">Invite a colleague</h2>
        {seats !== null && team.length >= seats ? (
          <p className="mt-2 text-sm text-fg-muted">All seats are in use. Upgrade your plan for more.</p>
        ) : (
          <form
            className="mt-4 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-start"
            onSubmit={(e) => {
              e.preventDefault()
              add()
            }}
          >
            <Field label="Name" error={errors.name}>
              {(p) => <Input {...p} value={name} onChange={(e) => setName(e.target.value)} />}
            </Field>
            <Field label="Work email" error={errors.email}>
              {(p) => <Input {...p} type="email" placeholder={`name@${company?.domain}`} value={email} onChange={(e) => setEmail(e.target.value)} />}
            </Field>
            <Button type="submit" className="sm:mt-7">
              <UserPlusIcon /> Invite
            </Button>
          </form>
        )}
      </section>
    </div>
  )
}
