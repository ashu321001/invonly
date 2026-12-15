import type { Transition, Variants } from "motion/react"

/** Calm ease-out. No bounce anywhere in the product. */
export const EASE = [0.22, 1, 0.36, 1] as const

export const DURATION = {
  fast: 0.2,
  base: 0.4,
  slow: 0.7,
} as const

export const STAGGER = 0.06

export const transition = {
  fast: { duration: DURATION.fast, ease: EASE },
  base: { duration: DURATION.base, ease: EASE },
  slow: { duration: DURATION.slow, ease: EASE },
} satisfies Record<string, Transition>

/** Fade + 8px rise: the default entrance for content. */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: transition.base },
}

export const fade: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: transition.base },
}

export const staggerParent = (delayChildren = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: STAGGER, delayChildren } },
})
