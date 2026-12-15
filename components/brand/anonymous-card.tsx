import {
  BadgeCheckIcon,
  ClockIcon,
  EyeOffIcon,
  FileCheckIcon,
  GraduationCapIcon,
  HandshakeIcon,
  LockIcon,
  ZapIcon,
} from "lucide-react"
import { Eyebrow } from "@/components/brand/eyebrow"
import { formatDate, formatPayRange } from "@/lib/format"
import { badgeLabels } from "@/lib/matching"
import { cn } from "@/lib/utils"
import type { AnonymousCard as Card, Badge } from "@/types/candidate"

const badgeIcons: Record<Badge, typeof BadgeCheckIcon> = {
  "work-verified": BadgeCheckIcon,
  "college-verified": GraduationCapIcon,
  "proof-of-work": FileCheckIcon,
  "immediate-joiner": ZapIcon,
  "serving-notice": ClockIcon,
  "offer-in-hand": HandshakeIcon,
}

function noticeLabel(n: Card["notice"]): string {
  if (n.serving) return n.lastDay ? `Serving notice, free ${formatDate(n.lastDay)}` : "Serving notice"
  if (n.days === undefined) return "Not set"
  if (n.days === 0) return "Can join immediately"
  return `${n.days} days`
}

/**
 * The anonymous card recruiters see before unlocking: role, experience,
 * skills, pay band (if shown), notice, cities and badges. Never a name,
 * employer, college or CV.
 */
export function AnonymousCard({ card, className }: { card: Card; className?: string }) {
  const sub = [
    card.experienceYears ? `${card.experienceYears} years` : null,
    card.currentCompany ?? null,
  ].filter(Boolean)

  return (
    <article
      className={cn("rounded-card border border-line bg-paper p-6", className)}
      aria-label={`Anonymous profile: ${card.headline}`}
    >
      <div className="flex items-center justify-between gap-4">
        <Eyebrow>Verified member</Eyebrow>
        <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
          <EyeOffIcon aria-hidden className="size-3.5" /> Name and employer hidden
        </span>
      </div>

      <h3 className="mt-4 font-display text-h3">{card.headline}</h3>
      {sub.length > 0 && <p className="mt-1 text-ink-soft">{sub.join(" · ")}</p>}

      {card.skills.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Skills">
          {card.skills.map((s) => (
            <li key={s} className="rounded-full bg-bone px-2.5 py-1 text-xs text-ink-soft">
              {s}
            </li>
          ))}
        </ul>
      )}

      <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-4 text-sm">
        <div className="col-span-2">
          <dt className="text-xs text-ink-muted">Expected pay</dt>
          <dd className="mt-0.5">
            {card.payBand && card.payBandVisible ? (
              <span className="font-display text-base tabular-nums">
                {formatPayRange(card.payBand.min, card.payBand.max)}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-ink-muted">
                <LockIcon aria-hidden className="size-3" /> Shown after unlock
              </span>
            )}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-ink-muted">Notice</dt>
          <dd className="mt-0.5 text-ink">{noticeLabel(card.notice)}</dd>
        </div>
        <div>
          <dt className="text-xs text-ink-muted">Cities</dt>
          <dd className="mt-0.5 text-ink">{card.cities.length ? card.cities.join(", ") : "Not set"}</dd>
        </div>
      </dl>

      {card.badges.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2" aria-label="Badges">
          {card.badges.map((b) => {
            const Icon = badgeIcons[b]
            return (
              <li key={b} className="inline-flex items-center gap-1.5 text-xs font-medium text-sage">
                <Icon aria-hidden className="size-3.5" /> {badgeLabels[b]}
              </li>
            )
          })}
        </ul>
      )}
    </article>
  )
}
