import { cn } from "@/lib/utils"

/** A short label above a heading, e.g. "Members only". */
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
        "flex items-center gap-2 text-sm font-semibold tracking-[-0.005em]",
        tone === "muted" && "text-fg-muted",
        tone === "accent" && "text-lime",
        tone === "ivory" && "text-fg-soft",
        className
      )}
    >
      {rule && <span aria-hidden className="size-1.5 rounded-full bg-current" />}
      {children}
    </p>
  )
}
