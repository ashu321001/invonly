"use client"

import { motion } from "motion/react"
import { UnlockIcon } from "lucide-react"
import { AnonymousCard } from "@/components/brand/anonymous-card"
import { EASE } from "@/lib/motion"
import type { AnonymousCard as Card } from "@/types/candidate"

/** Hero visual: your anonymous card, and the moment a verified company unlocks it. */
export function HeroCard({ card }: { card: Card }) {
  return (
    <div className="relative pb-10">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: EASE, delay: 0.2 }}
      >
        <AnonymousCard card={card} className="shadow-float" />
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE, delay: 1.1 }}
        className="absolute right-4 bottom-0 left-4 flex items-center gap-3 rounded-card bg-ink px-4 py-3 text-ivory shadow-float sm:left-auto sm:max-w-sm"
        role="note"
        aria-label="Example notification"
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-oxblood">
          <UnlockIcon aria-hidden className="size-4" />
        </span>
        <span className="min-w-0 text-sm leading-snug">
          <span className="block truncate font-medium">Ledgerline unlocked your profile</span>
          <span className="block truncate text-ivory/60">Series C fintech · verified recruiter · today</span>
        </span>
      </motion.div>
    </div>
  )
}
