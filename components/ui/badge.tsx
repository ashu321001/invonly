import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Slot } from "radix-ui"

/** Quiet labels. Status variants always carry a word, never colour alone. */
const badgeVariants = cva(
  "inline-flex h-6 w-fit shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-full border px-2.5 text-xs font-medium whitespace-nowrap [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        default: "border-transparent bg-ink text-ivory",
        outline: "border-ink/15 text-ink-soft",
        secondary: "border-transparent bg-bone text-ink-soft",
        accent: "border-oxblood/25 bg-oxblood/[0.06] text-oxblood",
        positive: "border-sage/25 bg-sage/[0.08] text-sage",
        caution: "border-ochre/25 bg-ochre/[0.08] text-ochre",
        destructive: "border-destructive/25 bg-destructive/[0.06] text-destructive",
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
