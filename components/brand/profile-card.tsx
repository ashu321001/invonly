"use client"

import * as React from "react"
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react"
import { BadgeCheckIcon, GraduationCapIcon, LockIcon, MailIcon, MapPinIcon, PhoneIcon } from "lucide-react"
import { formatDate, formatPayRange } from "@/lib/format"
import { badgeLabels } from "@/lib/matching"
import { cn } from "@/lib/utils"
import type { RecruiterCard } from "@/types/candidate"

const AVATAR_TONES = ["#c8f25c", "#7ab8ff", "#f5b84a", "#ff9f8a", "#b9a6ff", "#6ee7a8"]

function initials(name: string) {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase()
}

/** A stable tone per name, so the same person always gets the same avatar. */
export function Avatar({ name, className }: { name: string; className?: string }) {
  const tone = AVATAR_TONES[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_TONES.length]
  return (
    <span
      aria-hidden
      className={cn("flex size-12 shrink-0 items-center justify-center rounded-full font-display text-base text-on-lime", className)}
      style={{ background: tone }}
    >
      {initials(name)}
    </span>
  )
}

const yearsText = (n: number) => (n === 0 ? "Under a year" : n === 1 ? "1 year" : `${n} years`)

export function noticeText(n: RecruiterCard["notice"]): string {
  if (n.serving) return n.lastDay ? `Free ${formatDate(n.lastDay)}` : "Serving notice"
  if (n.days === undefined) return "Not set"
  if (n.days === 0) return "Immediate"
  return `${n.days} days`
}

/**
 * The profile a recruiter sees in search: everything about the work and the
 * person, except contact details. Email and phone open only on unlock.
 */
export function ProfileCard({
  card,
  interactive = true,
  className,
}: {
  card: RecruiterCard
  /** Tilt toward the cursor on desktop */
  interactive?: boolean
  className?: string
}) {
  const reduce = useReducedMotion()
  const ref = React.useRef<HTMLDivElement>(null)
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const rx = useSpring(useTransform(py, [0, 1], [6, -6]), { stiffness: 180, damping: 20 })
  const ry = useSpring(useTransform(px, [0, 1], [-8, 8]), { stiffness: 180, damping: 20 })
  const gx = useTransform(px, (v) => `${v * 100}%`)
  const gy = useTransform(py, (v) => `${v * 100}%`)
  const shine = useMotionTemplate`radial-gradient(420px circle at ${gx} ${gy}, rgb(255 255 255 / 0.08), transparent 45%)`
  const tilt = interactive && !reduce

  function onMove(e: React.PointerEvent) {
    if (!tilt || e.pointerType !== "mouse" || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    px.set((e.clientX - r.left) / r.width)
    py.set((e.clientY - r.top) / r.height)
  }
  function onLeave() {
    px.set(0.5)
    py.set(0.5)
  }

  const meta = [
    card.experienceYears !== undefined ? (card.experienceYears === 0 ? "Under 1 yr" : `${card.experienceYears} yrs`) : null,
    card.cities[0] ?? null,
  ].filter(Boolean)

  return (
    <div style={{ perspective: 1200 }} className={cn("@container", className)}>
      <motion.article
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        style={tilt ? { rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" } : undefined}
        className="relative overflow-hidden rounded-[22px] border border-hairline-strong bg-[linear-gradient(180deg,#171a21,#0f1115)] p-5 shadow-card sm:p-6"
        aria-label={`Profile card: ${card.name}, ${card.headline}`}
      >
        {tilt && <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: shine }} />}

        <div className="relative flex items-start gap-4">
          <Avatar name={card.name} />
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 font-display text-[1.1875rem] leading-tight tracking-[-0.02em]">
              <span className="truncate">{card.name}</span>
              {card.badges.includes("work-verified") && (
                <BadgeCheckIcon aria-label="Verified" className="size-[18px] shrink-0 fill-lime text-on-lime" />
              )}
            </p>
            <p className="mt-0.5 line-clamp-2 text-[0.9375rem] leading-snug text-fg-soft">
              {card.headline}
              {card.employer && <span className="text-fg-muted"> at {card.employer}</span>}
            </p>
            {meta.length > 0 && (
              <p className="mt-1 flex items-center gap-1 text-sm text-fg-muted">
                <MapPinIcon aria-hidden className="size-3.5 shrink-0" /> {meta.join(" · ")}
              </p>
            )}
            {card.college && (
              <p className="mt-0.5 flex items-center gap-1 text-sm text-fg-muted">
                <GraduationCapIcon aria-hidden className="size-3.5 shrink-0" /> <span className="truncate">{card.college}</span>
              </p>
            )}
          </div>
        </div>

        <dl className="relative mt-5 grid gap-px overflow-hidden rounded-xl border border-hairline bg-hairline @[24rem]:grid-cols-3">
          <div className="flex items-baseline justify-between gap-3 bg-surface px-3 py-2.5 @[24rem]:block">
            <dt className="text-[0.6875rem] text-fg-muted">Expects</dt>
            <dd className="mt-0.5 font-display text-[0.9375rem] tabular-nums">
              {card.payBand && card.payBandVisible ? formatPayRange(card.payBand.min, card.payBand.max) : "On unlock"}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-3 bg-surface px-3 py-2.5 @[24rem]:block">
            <dt className="text-[0.6875rem] text-fg-muted">Notice</dt>
            <dd className="mt-0.5 font-display text-[0.9375rem]">{noticeText(card.notice)}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-3 bg-surface px-3 py-2.5 @[24rem]:block">
            <dt className="text-[0.6875rem] text-fg-muted">Experience</dt>
            <dd className="mt-0.5 font-display text-[0.9375rem] tabular-nums">
              {card.experienceYears !== undefined ? yearsText(card.experienceYears) : "—"}
            </dd>
          </div>
        </dl>

        {card.skills.length > 0 && (
          <ul className="relative mt-4 flex flex-wrap gap-1.5" aria-label="Skills">
            {card.skills.slice(0, 6).map((s) => (
              <li key={s} className="rounded-full border border-hairline bg-white/[0.04] px-2.5 py-1 text-xs text-fg-soft">
                {s}
              </li>
            ))}
          </ul>
        )}

        {card.badges.length > 0 && (
          <ul className="relative mt-4 flex flex-wrap gap-x-3 gap-y-1.5" aria-label="Badges">
            {card.badges.map((b) => (
              <li key={b} className="inline-flex items-center gap-1.5 text-xs font-medium text-positive">
                <span aria-hidden className="size-1.5 rounded-full bg-positive" /> {badgeLabels[b]}
              </li>
            ))}
          </ul>
        )}

        {/* Contact: the only thing locked */}
        <div className="relative mt-5 rounded-xl border border-dashed border-lime/30 bg-lime/[0.04] p-3">
          <div className="flex items-center justify-between gap-3">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-lime">
              <LockIcon aria-hidden className="size-3.5" /> Contact locked
            </p>
            <p className="hidden text-[0.6875rem] text-fg-muted @[22rem]:block">Verified recruiters unlock</p>
          </div>
          <div className="mt-2.5 grid gap-1.5 text-sm text-fg-muted" aria-label="Email and phone hidden until unlock">
            <p className="flex items-center gap-2">
              <MailIcon aria-hidden className="size-3.5 shrink-0" />
              <span aria-hidden className="select-none blur-[5px]">{card.name.split(" ")[0].toLowerCase()}@mailbox.in</span>
            </p>
            <p className="flex items-center gap-2">
              <PhoneIcon aria-hidden className="size-3.5 shrink-0" />
              <span aria-hidden className="select-none blur-[5px]">+91 98•• ••• 210</span>
            </p>
          </div>
        </div>
      </motion.article>
    </div>
  )
}
