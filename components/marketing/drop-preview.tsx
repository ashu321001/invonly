"use client"

import { motion } from "motion/react"
import { formatPayRange } from "@/lib/format"
import { fadeUp, staggerParent } from "@/lib/motion"
import type { Role } from "@/types"

/** Hero visual: what a weekly drop looks like. */
export function DropPreview({ roles }: { roles: Role[] }) {
  return (
    <motion.div
      initial="hidden"
      animate="show"
      variants={staggerParent(0.3)}
      className="rounded-member border border-line bg-paper p-2 shadow-float"
      aria-label="Example of a weekly drop"
    >
      <motion.div variants={fadeUp} className="flex items-baseline justify-between px-4 pt-4 pb-3">
        <p className="text-eyebrow font-medium text-ink-muted uppercase">Your drop · this week</p>
        <p className="text-xs text-ink-muted">{roles.length} roles</p>
      </motion.div>
      <ul className="grid gap-1">
        {roles.map((r) => (
          <motion.li
            key={r.id}
            variants={fadeUp}
            className="rounded-card bg-ivory/70 px-4 py-4"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="truncate font-display text-lg leading-snug">{r.title}</p>
                <p className="mt-0.5 truncate text-sm text-ink-muted">
                  {r.team} · {r.company.descriptor}
                </p>
              </div>
              <p className="shrink-0 font-display text-lg tabular-nums">{formatPayRange(r.pay.min, r.pay.max)}</p>
            </div>
          </motion.li>
        ))}
      </ul>
      <motion.p variants={fadeUp} className="px-4 pt-3 pb-3 text-sm text-ink-muted">
        Chosen for you by a person, not a feed.
      </motion.p>
    </motion.div>
  )
}
