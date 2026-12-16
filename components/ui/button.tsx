import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Slot } from "radix-ui"

/**
 * InvOnly button. 44px tall by default (thumb-friendly).
 * - default: lime, the primary action, with a soft glow on hover
 * - accent:  the same lime, for the one decisive action on a screen
 * - outline / secondary / ghost / link: quieter actions on dark surfaces
 */
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-[10px] border border-transparent text-[0.9375rem] font-semibold tracking-[-0.01em] whitespace-nowrap transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-club outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/40 active:not-aria-[haspopup]:scale-[0.97] disabled:pointer-events-none disabled:opacity-40 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-lime text-on-lime shadow-[inset_0_1px_0_rgb(255_255_255/0.35)] hover:bg-[#d4f877] hover:shadow-glow",
        accent: "bg-lime text-on-lime shadow-[inset_0_1px_0_rgb(255_255_255/0.35)] hover:bg-[#d4f877] hover:shadow-glow",
        outline: "border-hairline-strong bg-white/[0.02] text-fg hover:border-white/25 hover:bg-white/[0.06]",
        secondary: "border-hairline bg-elevated text-fg shadow-[inset_0_1px_0_rgb(255_255_255/0.06)] hover:bg-raised",
        ghost: "text-fg-soft hover:bg-white/[0.06] hover:text-fg",
        destructive: "bg-destructive/10 text-destructive hover:bg-destructive/15",
        link: "h-auto rounded-none px-0 text-fg underline decoration-white/25 underline-offset-4 hover:decoration-lime",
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
