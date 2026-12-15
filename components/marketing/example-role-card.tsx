import { PayRange } from "@/components/brand/pay-range"
import { Eyebrow } from "@/components/brand/eyebrow"
import type { Role } from "@/types"

/** A sample role on the landing page: anonymised, pay always shown. */
export function ExampleRoleCard({ role }: { role: Role }) {
  return (
    <article className="flex h-full flex-col rounded-card border border-line bg-paper p-6">
      <Eyebrow>
        {role.company.descriptor} · {role.city}
      </Eyebrow>
      <h3 className="mt-3 font-display text-h3">
        {role.title}, {role.team}
      </h3>
      <p className="mt-3 flex-1 text-[0.9375rem] leading-relaxed text-ink-soft">{role.hook}</p>
      <div className="mt-6 border-t border-line pt-4">
        <PayRange min={role.pay.min} max={role.pay.max} basis={role.pay.basis} extras={role.pay.extras} />
        <p className="mt-1 text-sm text-ink-muted">
          {role.experience.min}–{role.experience.max} years · {role.workMode}
        </p>
      </div>
    </article>
  )
}
