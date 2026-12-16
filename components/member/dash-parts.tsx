"use client"

import * as React from "react"
import { animate, motion, useInView, useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"

/** A number that counts up when it first comes into view. */
export function CountUp({ value, className }: { value: number; className?: string }) {
  const ref = React.useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const reduce = useReducedMotion()
  const [shown, setShown] = React.useState(reduce ? value : 0)
  React.useEffect(() => {
    if (!inView || reduce) return
    const c = animate(0, value, { duration: 1.1, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setShown(Math.round(v)) })
    return () => c.stop()
  }, [inView, reduce, value])
  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {reduce ? value : shown}
    </span>
  )
}

/** Area chart of daily counts, oldest first. Draws itself in. */
export function Sparkline({ data, className, label }: { data: number[]; className?: string; label: string }) {
  const w = 300
  const h = 72
  const max = Math.max(1, ...data)
  const step = data.length > 1 ? w / (data.length - 1) : w
  const pts = data.map((d, i) => [i * step, h - 6 - (d / max) * (h - 14)] as const)
  // Smooth the line with simple cubic segments
  const line = pts.reduce((acc, [x, y], i) => {
    if (i === 0) return `M${x},${y}`
    const [px, py] = pts[i - 1]
    const cx = (px + x) / 2
    return `${acc} C${cx},${py} ${cx},${y} ${x},${y}`
  }, "")
  const area = `${line} L${w},${h} L0,${h} Z`
  const id = React.useId()
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" role="img" aria-label={label} className={cn("h-20 w-full overflow-visible", className)}>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="var(--lime)" stopOpacity="0.28" />
          <stop offset="100%" stopColor="var(--lime)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.path d={area} fill={`url(#${id})`} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.4 }} />
      <motion.path
        d={line}
        fill="none"
        stroke="var(--lime)"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  )
}

/** Daily counts as bars that grow in, oldest first. Today is highlighted. */
export function Bars({ data, className, label }: { data: number[]; className?: string; label: string }) {
  const max = Math.max(1, ...data)
  return (
    <div role="img" aria-label={label} className={cn("flex h-24 items-end gap-[3px]", className)}>
      {data.map((d, i) => (
        <motion.span
          key={i}
          aria-hidden
          className={cn("flex-1 rounded-t-[3px]", d ? (i === data.length - 1 ? "bg-lime" : "bg-lime/55") : "bg-white/[0.06]")}
          initial={{ height: 3 }}
          whileInView={{ height: d ? `${Math.max(14, (d / max) * 100)}%` : 3 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: i * 0.015, ease: [0.22, 1, 0.36, 1] }}
        />
      ))}
    </div>
  )
}

/** A progress ring, 0–100, with the value in the middle. */
export function Ring({ value, size = 88, label, tone = "lime" }: { value: number; size?: number; label: string; tone?: "lime" | "warn" }) {
  const r = 40
  const c = 2 * Math.PI * r
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="-rotate-90" role="img" aria-label={`${label}: ${value} out of 100`}>
        <circle cx="50" cy="50" r={r} fill="none" stroke="rgb(255 255 255 / 0.08)" strokeWidth="9" />
        <motion.circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke={tone === "lime" ? "var(--lime)" : "var(--warn)"}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          whileInView={{ strokeDashoffset: c * (1 - value / 100) }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <span aria-hidden className="absolute inset-0 flex items-center justify-center font-display text-xl tracking-[-0.03em]">
        <CountUp value={value} />
      </span>
    </div>
  )
}

const LOGO_TONES = ["#1f3b2d", "#1f2d45", "#3d2a1a", "#3a2140", "#203a3d", "#40261f"]
const LOGO_INK = ["#8ff0b8", "#9cc8ff", "#ffc27a", "#e2b3ff", "#86e6e0", "#ffa58f"]

/** A company monogram tile, tinted per company. */
export function CompanyLogo({ name, className }: { name: string; className?: string }) {
  const i = [...name].reduce((a, ch) => a + ch.charCodeAt(0), 0) % LOGO_TONES.length
  const letters = name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
  return (
    <span
      aria-hidden
      className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/10 font-display text-sm", className)}
      style={{ background: LOGO_TONES[i], color: LOGO_INK[i] }}
    >
      {letters}
    </span>
  )
}

/** A dashboard tile. */
export function Tile({ className, children, ...props }: React.ComponentProps<"section">) {
  return (
    <section className={cn("panel relative overflow-hidden p-5 sm:p-6", className)} {...props}>
      {children}
    </section>
  )
}
