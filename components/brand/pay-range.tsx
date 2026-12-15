import { LockIcon } from "lucide-react"
import { formatPayRange } from "@/lib/format"
import { cn } from "@/lib/utils"

const sizes = {
  sm: "text-lg",
  md: "text-2xl",
  lg: "text-h2",
} as const

/**
 * A pay range in lakhs, set in the display serif with tabular figures.
 * `hidden` shows the private state used before an intro is accepted.
 */
export function PayRange({
  min,
  max,
  basis = "fixed",
  extras = [],
  hidden = false,
  size = "md",
  className,
}: {
  min: number
  max: number
  /** What the range covers */
  basis?: "fixed" | "total"
  /** e.g. ["ESOPs", "Joining bonus"] */
  extras?: string[]
  hidden?: boolean
  size?: keyof typeof sizes
  className?: string
}) {
  if (hidden) {
    return (
      <p className={cn("inline-flex items-center gap-2 text-sm text-ink-muted", className)}>
        <LockIcon aria-hidden className="size-3.5" />
        Pay shared after you accept an intro
      </p>
    )
  }

  return (
    <p className={cn("flex flex-wrap items-baseline gap-x-2 gap-y-1", className)}>
      <span className={cn("font-display text-ink tabular-nums", sizes[size])}>
        {formatPayRange(min, max)}
      </span>
      <span className="text-sm text-ink-muted">
        {basis === "fixed" ? "fixed" : "total CTC"}
        {extras.length > 0 && <> · + {extras.join(" + ")}</>}
      </span>
    </p>
  )
}
