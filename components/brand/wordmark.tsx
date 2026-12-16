import { cn } from "@/lib/utils"

const sizes = {
  sm: { text: "text-base", mark: "size-6" },
  md: { text: "text-lg", mark: "size-7" },
  lg: { text: "text-3xl", mark: "size-10" },
} as const

/** The mark: a lime tile with a keyhole, because profiles open only when unlocked. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("size-7 shrink-0", className)}>
      <rect width="32" height="32" rx="9" fill="var(--lime)" />
      <circle cx="16" cy="13.2" r="4.6" fill="var(--on-lime)" />
      <path d="M13.6 15.5h4.8l1.3 8.3h-7.4z" fill="var(--on-lime)" />
    </svg>
  )
}

/** Mark plus "InvOnly" in Satoshi Bold. */
export function Wordmark({ size = "md", className }: { size?: keyof typeof sizes; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)} aria-label="InvOnly">
      <Mark className={sizes[size].mark} />
      <span aria-hidden className={cn("font-display leading-none tracking-[-0.04em]", sizes[size].text)}>
        InvOnly
      </span>
    </span>
  )
}
