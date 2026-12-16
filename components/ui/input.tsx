import * as React from "react"
import { cn } from "@/lib/utils"

/** 48px tall, 16px text (prevents iOS zoom), paper surface, ink focus. */
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-12 w-full min-w-0 rounded-input border border-input bg-paper px-3.5 text-base text-ink transition-[border-color,box-shadow] outline-none placeholder:text-fg-muted/70 file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:border-lime/60 focus-visible:ring-3 focus-visible:ring-lime/15 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/15",
        className
      )}
      {...props}
    />
  )
}

export { Input }
