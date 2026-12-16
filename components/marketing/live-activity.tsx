"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { EyeIcon, SearchIcon, UnlockIcon } from "lucide-react"
import { cn } from "@/lib/utils"

type Event = { icon: "unlock" | "view" | "search"; who: string; what: string; when: string }

/** Illustrative events: the kind of activity a member sees. Not live data. */
const EVENTS: Event[] = [
  { icon: "unlock", who: "Ledgerline", what: "unlocked your profile", when: "just now" },
  { icon: "search", who: "Staff Engineer · Bengaluru", what: "you match a new search", when: "2m" },
  { icon: "view", who: "Northstar Cloud", what: "viewed your card", when: "6m" },
  { icon: "unlock", who: "Kestrel Commerce", what: "unlocked your profile", when: "12m" },
  { icon: "search", who: "Senior PM · Gurgaon", what: "you match a new search", when: "20m" },
]

const icons = { unlock: UnlockIcon, view: EyeIcon, search: SearchIcon }

export function LiveActivity({ className }: { className?: string }) {
  const reduce = useReducedMotion()
  const [i, setI] = React.useState(0)
  React.useEffect(() => {
    if (reduce) return
    const t = setInterval(() => setI((n) => (n + 1) % EVENTS.length), 2800)
    return () => clearInterval(t)
  }, [reduce])

  const shown = [0, 1, 2].map((k) => EVENTS[(i + k) % EVENTS.length])

  return (
    <div className={cn("grid gap-2", className)} aria-label="Example member activity">
      <AnimatePresence initial={false} mode="popLayout">
        {shown.map((e, k) => {
          const Icon = icons[e.icon]
          return (
            <motion.div
              key={`${e.who}-${(i + k) % EVENTS.length}`}
              layout
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: k === 0 ? 1 : 0.75 - k * 0.2, y: 0, scale: 1 - k * 0.03 }}
              exit={{ opacity: 0, y: 12, scale: 0.94 }}
              transition={{ type: "spring", stiffness: 260, damping: 26 }}
              className="flex items-center gap-3 rounded-2xl border border-hairline-strong bg-elevated/90 px-3.5 py-2.5 shadow-float backdrop-blur-md"
            >
              <span
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full",
                  e.icon === "unlock" ? "bg-lime text-on-lime" : "bg-white/[0.07] text-fg-soft"
                )}
              >
                <Icon aria-hidden className="size-4" />
              </span>
              <p className="min-w-0 flex-1 text-sm leading-snug">
                <span className="font-semibold text-fg">{e.who}</span>{" "}
                <span className="text-fg-muted">{e.what}</span>
              </p>
              <span className="shrink-0 text-xs text-fg-muted tabular-nums">{e.when}</span>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
