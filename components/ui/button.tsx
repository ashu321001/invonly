import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Slot } from "radix-ui"

/**
 * InvOnly button. Pill-shaped, 44px tall by default (thumb-friendly).
 * - default: ink, the everyday primary action
 * - accent:  oxblood, reserved for the one decisive action on a screen
 * - outline / ghost / link: quieter actions
 */
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-transparent text-[0.9375rem] font-medium whitespace-nowrap transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-club outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/25 active:not-aria-[haspopup]:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-ink text-ivory hover:bg-ink-soft",
        accent: "bg-oxblood text-ivory hover:bg-oxblood-deep",
        outline: "border-ink/20 bg-transparent text-ink hover:border-ink/40 hover:bg-bone/60",
        secondary: "bg-bone text-ink hover:bg-[color-mix(in_oklab,var(--bone),var(--ink)_6%)]",
        ghost: "text-ink hover:bg-bone/70",
        destructive: "bg-destructive/10 text-destructive hover:bg-destructive/15",
        link: "h-auto rounded-none px-0 text-ink underline decoration-ink/25 underline-offset-4 hover:decoration-ink",
      },
      size: {
        default: "h-11 px-6",
        sm: "h-9 px-4 text-sm",
        lg: "h-13 px-8 text-base",
        icon: "size-11",
        "icon-sm": "size-9",
      },
    },
    compoundVariants: [{ variant: "link", className: "h-auto px-0" }],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
