import { cn } from "@/lib/utils"

/** Small uppercase label above a heading, e.g. "MEMBERS ONLY". */
export function Eyebrow({
  children,
  rule = false,
  tone = "muted",
  className,
}: {
  children: React.ReactNode
  /** Draw a short hairline before the label */
  rule?: boolean
  tone?: "muted" | "accent" | "ivory"
  className?: string
}) {
  return (
    <p
      className={cn(
        "flex items-center gap-3 text-eyebrow font-medium uppercase",
        tone === "muted" && "text-ink-muted",
        tone === "accent" && "text-oxblood",
        tone === "ivory" && "text-ivory/60",
        className
      )}
    >
      {rule && <span aria-hidden className="h-px w-6 bg-current opacity-60" />}
      {children}
    </p>
  )
}
