"use client"

import * as React from "react"
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react"
import { EASE } from "@/lib/motion"
import { formatMemberNo, formatMonth } from "@/lib/format"
import { cn } from "@/lib/utils"

export type MembershipCardProps = {
  name: string
  memberNo: number
  since: Date | string
  city: string
  /** Play the acceptance reveal (rise, settle, foil sweep). Off = static card. */
  reveal?: boolean
  className?: string
}

/**
 * The acceptance moment. An ink card, credit-card proportions, with an
 * oxblood foil sheen. It rises and settles once; on devices with a pointer it
 * tilts gently toward the cursor. Respects reduced-motion.
 */
export function MembershipCard({
  name,
  memberNo,
  since,
  city,
  reveal = true,
  className,
}: MembershipCardProps) {
  const reduce = useReducedMotion()
  const animate = reveal && !reduce

  // Pointer tilt (max ~6deg), softened by a spring
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const spring = { stiffness: 120, damping: 18, mass: 0.6 }
  const rotateY = useSpring(useTransform(px, [0, 1], [-6, 6]), spring)
  const rotateX = useSpring(useTransform(py, [0, 1], [5, -5]), spring)
  // Soft light that follows the pointer
  const glowX = useTransform(px, [0, 1], ["20%", "80%"])
  const glowY = useTransform(py, [0, 1], ["10%", "90%"])
  const glow = useMotionTemplate`radial-gradient(120% 90% at ${glowX} ${glowY}, rgb(247 243 236 / 0.10), transparent 55%)`

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (reduce || e.pointerType !== "mouse") return
    const r = e.currentTarget.getBoundingClientRect()
    px.set((e.clientX - r.left) / r.width)
    py.set((e.clientY - r.top) / r.height)
  }
  function onPointerLeave() {
    px.set(0.5)
    py.set(0.5)
  }

  const delayed = (delay: number) => ({
    initial: animate ? { opacity: 0, y: 6 } : false,
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: EASE, delay },
  })

  return (
    <div className={cn("w-full max-w-[22.5rem] [perspective:1200px]", className)}>
      <motion.div
        role="img"
        aria-label={`InvOnly membership card for ${name}, member number ${formatMemberNo(memberNo)}, ${city}, since ${formatMonth(since)}`}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        initial={animate ? { opacity: 0, y: 48, rotateX: 22, scale: 0.96 } : false}
        animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
        transition={{ duration: 1.1, ease: EASE }}
        style={reduce ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="relative aspect-[1.586] w-full overflow-hidden rounded-member bg-ink text-ivory shadow-card"
      >
        {/* Depth: a faint warm vignette and inner hairline */}
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(140%_100%_at_0%_0%,#2a2d35_0%,#15171c_55%,#0e0f13_100%)]"
        />
        <div aria-hidden className="absolute inset-[7px] rounded-[14px] border border-ivory/[0.07]" />

        {/* Pointer-following light */}
        {!reduce && <motion.div aria-hidden className="absolute inset-0" style={{ background: glow }} />}

        {/* Oxblood foil sweep, plays once */}
        {animate && (
          <motion.div
            aria-hidden
            className="absolute inset-y-0 -left-1/2 w-1/2 mix-blend-screen"
            style={{
              background:
                "linear-gradient(100deg, transparent 0%, rgb(122 46 38 / 0.0) 20%, rgb(176 92 78 / 0.55) 45%, rgb(247 243 236 / 0.35) 50%, rgb(122 46 38 / 0.45) 55%, transparent 80%)",
            }}
            initial={{ x: "0%" }}
            animate={{ x: "320%" }}
            transition={{ duration: 1.4, ease: [0.45, 0, 0.2, 1], delay: 0.9 }}
          />
        )}

        {/* Embossed monogram */}
        <div
          aria-hidden
          className="pointer-events-none absolute -right-4 -bottom-10 font-display text-[11rem] leading-none text-ivory/[0.035] italic select-none"
        >
          Only
        </div>

        {/* Content */}
        <div className="relative flex h-full flex-col justify-between p-6">
          <div className="flex items-start justify-between">
            <span className="font-display text-xl leading-none tracking-[-0.02em]">
              Inv<em className="italic">Only</em>
            </span>
            <span className="text-[0.625rem] font-medium tracking-[0.2em] text-ivory/50 uppercase">
              Member
            </span>
          </div>

          <div>
            <motion.div {...delayed(1.3)} className="mb-4 h-px w-10 bg-oxblood" />
            <motion.p
              {...delayed(1.4)}
              className="font-display text-[1.625rem] leading-tight tracking-[-0.01em]"
            >
              {name}
            </motion.p>
            <motion.dl
              {...delayed(1.55)}
              className="mt-3 grid grid-cols-3 gap-3 text-[0.625rem] tracking-[0.14em] uppercase"
            >
              <div>
                <dt className="text-ivory/40">No.</dt>
                <dd className="mt-1 font-sans text-xs tracking-[0.08em] text-ivory/85 tabular-nums">
                  {formatMemberNo(memberNo)}
                </dd>
              </div>
              <div>
                <dt className="text-ivory/40">Since</dt>
                <dd className="mt-1 text-xs tracking-[0.08em] text-ivory/85">{formatMonth(since)}</dd>
              </div>
              <div>
                <dt className="text-ivory/40">City</dt>
                <dd className="mt-1 truncate text-xs tracking-[0.08em] text-ivory/85">{city}</dd>
              </div>
            </motion.dl>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
