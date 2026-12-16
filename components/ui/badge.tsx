import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Slot } from "radix-ui"

/** Quiet labels. Status variants always carry a word, never colour alone. */
const badgeVariants = cva(
  "inline-flex h-6 w-fit shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-full border px-2.5 text-xs font-medium tracking-[-0.005em] whitespace-nowrap [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        default: "border-transparent bg-lime text-on-lime",
        outline: "border-hairline-strong bg-white/[0.03] text-fg-soft",
        secondary: "border-hairline bg-elevated text-fg-soft",
        accent: "border-lime/30 bg-lime/10 text-lime",
        positive: "border-positive/30 bg-positive/10 text-positive",
        caution: "border-warn/30 bg-warn/10 text-warn",
        destructive: "border-danger/30 bg-danger/10 text-danger",
      },
    },
    defaultVariants: {
      variant: "outline",
    },
  }
)

function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
