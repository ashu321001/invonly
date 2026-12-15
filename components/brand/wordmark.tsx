import { cn } from "@/lib/utils"

const sizes = {
  sm: "text-lg",
  md: "text-2xl",
  lg: "text-4xl",
} as const

/** "InvOnly" set in the display serif, "Only" in italic. */
export function Wordmark({
  size = "md",
  className,
}: {
  size?: keyof typeof sizes
  className?: string
}) {
  return (
    <span
      className={cn("font-display leading-none tracking-[-0.02em] select-none", sizes[size], className)}
      aria-label="InvOnly"
    >
      Inv<em className="italic">Only</em>
    </span>
  )
}
