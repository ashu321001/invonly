"use client"

import { ShieldCheckIcon } from "lucide-react"
import { functionLabels, stageLabels } from "@/lib/format-labels"
import { useRecruiterStore } from "@/lib/store/recruiter"
import { SignOutButton } from "@/components/auth/sign-out-button"

const rules = [
  "Real, open roles only. Unlock someone because you have a role for them.",
  "Write like a person: say why this role and why them. No mass or copy-paste messages.",
  "Never ask a candidate for money, for anything.",
  "Respect a no. Don’t contact someone again about the same role.",
  "Candidates see every unlock and can report misuse. Confirmed reports cost access.",
]

export function CompanyView() {
  const { company, account } = useRecruiterStore()
  return (
    <div className="grid gap-8">
      <header>
        <p className="text-sm font-semibold text-lime">Company</p>
        <h1 className="mt-2 font-display text-h1">{company?.name}</h1>
        <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-positive">
          <ShieldCheckIcon aria-hidden className="size-4" /> Verified company · {company?.domain}
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="panel rounded-2xl p-5" aria-labelledby="co-h">
          <h2 id="co-h" className="font-semibold">What candidates see</h2>
          <p className="mt-1 text-sm text-fg-muted">Shown when you unlock someone, and used to match their wishes.</p>
          <dl className="mt-4 grid gap-2.5 text-[0.9375rem]">
            {[
              ["Sector", company?.sector],
              ["Stage", company ? `${stageLabels[company.stage]}${company.stageLabel && company.stageLabel !== stageLabels[company.stage] ? ` · ${company.stageLabel}` : ""}` : ""],
              ["Size", company?.size],
              ["Website", company?.domain],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[6rem_1fr] gap-3">
                <dt className="text-sm text-fg-muted">{k}</dt>
                <dd className="text-fg-soft">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="panel rounded-2xl p-5" aria-labelledby="you-h">
          <h2 id="you-h" className="font-semibold">You</h2>
          <dl className="mt-4 grid gap-2.5 text-[0.9375rem]">
            {[
              ["Name", account?.name],
              ["Title", account?.title],
              ["Email", account?.email],
              ["Hires for", account?.hiresFor.map((f) => functionLabels[f]).join(", ")],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[6rem_1fr] gap-3">
                <dt className="text-sm text-fg-muted">{k}</dt>
                <dd className="min-w-0 truncate text-fg-soft">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <section className="panel rounded-2xl p-5" aria-labelledby="rules-h">
        <h2 id="rules-h" className="font-semibold">Recruiter rules</h2>
        <ol className="mt-3 grid gap-2.5">
          {rules.map((r, i) => (
            <li key={r} className="flex gap-3 text-fg-soft">
              <span className="font-mono text-sm text-lime">0{i + 1}</span> {r}
            </li>
          ))}
        </ol>
      </section>
      <SignOutButton className="w-fit" />
    </div>
  )
}
