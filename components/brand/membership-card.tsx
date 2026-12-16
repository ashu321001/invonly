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
import { Mark } from "./wordmark"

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
 * The acceptance moment: a black metal card with a holographic band and the
 * lime mark. It rises and settles once; with a mouse it tilts toward the
 * cursor and the band shifts. Respects reduced-motion.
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
  const glow = useMotionTemplate`radial-gradient(90% 70% at ${glowX} ${glowY}, rgb(255 255 255 / 0.12), transparent 55%)`
  const glowShiftX = useTransform(px, [0, 1], ["-12%", "12%"])
  const glowShiftY = useTransform(py, [0, 1], ["-10%", "10%"])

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
    <div className={cn("relative w-full max-w-[22.5rem] [perspective:1200px]", className)}>
      <motion.div
        role="img"
        aria-label={`InvOnly membership card for ${name}, member number ${formatMemberNo(memberNo)}, ${city}, since ${formatMonth(since)}`}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        initial={animate ? { opacity: 0, y: 48, rotateX: 22, scale: 0.96 } : false}
        animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
        transition={{ duration: 1.1, ease: EASE }}
        style={reduce ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="relative aspect-[1.586] w-full overflow-hidden rounded-member bg-[#0b0c10] text-fg shadow-[0_30px_80px_-20px_rgb(0_0_0/0.8),0_0_0_1px_rgb(255_255_255/0.09)]"
      >
        {/* Brushed metal base */}
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(130%_90%_at_0%_0%,#262a33_0%,#12141a_50%,#0a0b0e_100%)]"
        />
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.07] [background:repeating-linear-gradient(90deg,#fff_0_1px,transparent_1px_3px)]"
        />
        {/* Holographic band that follows the pointer */}
        <motion.div
          aria-hidden
          className="absolute -inset-1/2 opacity-40 mix-blend-color-dodge"
          style={{
            background:
              "conic-gradient(from 210deg at 50% 50%, transparent 0deg, #c8f25c55 40deg, #7ab8ff55 90deg, #e2b3ff55 140deg, transparent 200deg)",
            x: reduce ? 0 : glowShiftX,
            y: reduce ? 0 : glowShiftY,
          }}
        />
        {!reduce && <motion.div aria-hidden className="absolute inset-0" style={{ background: glow }} />}

        {/* Light sweep, plays once */}
        {animate && (
          <motion.div
            aria-hidden
            className="absolute inset-y-0 -left-1/2 w-1/2 mix-blend-screen"
            style={{
              background:
                "linear-gradient(100deg, transparent 0%, rgb(200 242 92 / 0.0) 25%, rgb(200 242 92 / 0.35) 45%, rgb(255 255 255 / 0.45) 50%, rgb(122 184 255 / 0.3) 55%, transparent 78%)",
            }}
            initial={{ x: "0%" }}
            animate={{ x: "320%" }}
            transition={{ duration: 1.4, ease: [0.45, 0, 0.2, 1], delay: 0.9 }}
          />
        )}

        {/* Content */}
        <div className="relative flex h-full flex-col justify-between p-5 sm:p-6">
          <div className="flex items-start justify-between">
            <span className="flex items-center gap-2">
              <Mark className="size-7" />
              <span className="font-display text-lg leading-none tracking-[-0.04em]">InvOnly</span>
            </span>
            <span className="rounded-full border border-lime/40 bg-lime/10 px-2.5 py-1 text-[0.625rem] font-semibold tracking-[0.16em] text-lime uppercase">
              Member
            </span>
          </div>

          {/* Chip */}
          <div
            aria-hidden
            className="h-7 w-10 rounded-md border border-white/20 bg-[linear-gradient(135deg,#d9dde4_0%,#8d939e_45%,#e8ebf0_60%,#9aa0ab_100%)] opacity-80"
          />

          <div>
            <motion.p
              {...delayed(1.4)}
              className="font-display text-[1.5rem] leading-tight tracking-[-0.035em] sm:text-[1.625rem]"
            >
              {name}
            </motion.p>
            <motion.dl {...delayed(1.55)} className="mt-2.5 grid grid-cols-3 gap-3 text-[0.625rem] tracking-[0.12em] uppercase">
              <div>
                <dt className="text-white/40">No.</dt>
                <dd className="mt-0.5 font-mono text-xs tracking-normal text-white/90 tabular-nums">{formatMemberNo(memberNo)}</dd>
              </div>
              <div>
                <dt className="text-white/40">Since</dt>
                <dd className="mt-0.5 text-xs tracking-normal text-white/90 normal-case">{formatMonth(since)}</dd>
              </div>
              <div>
                <dt className="text-white/40">City</dt>
                <dd className="mt-0.5 truncate text-xs tracking-normal text-white/90 normal-case">{city}</dd>
              </div>
            </motion.dl>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
