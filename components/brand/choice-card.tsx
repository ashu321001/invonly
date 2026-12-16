"use client"

import * as React from "react"
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui"
import { CheckIcon } from "lucide-react"
import { cn } from "@/lib/utils"

type Option = {
  value: string
  label: string
  description?: string
}

type BaseProps = {
  options: Option[]
  /** "list" stacks full-width cards; "chips" wraps compact pills */
  layout?: "list" | "chips"
  className?: string
  "aria-label"?: string
}

type SingleProps = BaseProps & {
  type: "single"
  value?: string
  onValueChange?: (value: string) => void
}

type MultipleProps = BaseProps & {
  type: "multiple"
  value?: string[]
  onValueChange?: (value: string[]) => void
  /** Stop selecting once this many are chosen */
  max?: number
}

/**
 * Tappable choices for onboarding: one topic, a few clear options.
 * Built on Radix ToggleGroup so it has roving focus and arrow-key support.
 */
export function ChoiceCards(props: SingleProps | MultipleProps) {
  const { options, layout = "list", className } = props

  const atMax =
    props.type === "multiple" && props.max !== undefined && (props.value?.length ?? 0) >= props.max

  const items = options.map((o) => {
    const selected =
      props.type === "single" ? props.value === o.value : (props.value ?? []).includes(o.value)
    const disabled = atMax && !selected

    return (
      <ToggleGroupPrimitive.Item
        key={o.value}
        value={o.value}
        disabled={disabled}
        className={cn(
          "group/choice relative text-left transition-[background-color,border-color,box-shadow] duration-200 ease-club outline-none focus-visible:ring-3 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-40",
          "border border-hairline bg-surface hover:border-hairline-strong hover:bg-elevated data-[state=on]:border-lime/60 data-[state=on]:bg-lime/[0.06]",
          layout === "list" && "flex w-full items-start gap-4 rounded-card px-5 py-4",
          layout === "chips" && "inline-flex h-10 items-center gap-2 rounded-full px-4 text-[0.9375rem] data-[state=on]:text-lime"
        )}
      >
        {layout === "list" ? (
          <>
            <span className="flex-1">
              <span className="block text-base font-semibold text-fg">{o.label}</span>
              {o.description && (
                <span className="mt-1 block text-sm leading-relaxed text-fg-muted">{o.description}</span>
              )}
            </span>
            <span
              aria-hidden
              className={cn(
                "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                selected ? "border-lime bg-lime text-on-lime" : "border-white/20"
              )}
            >
              {selected && <CheckIcon className="size-3" strokeWidth={2.5} />}
            </span>
          </>
        ) : (
          <>
            {selected && <CheckIcon aria-hidden className="-ml-0.5 size-3.5" strokeWidth={2.5} />}
            <span className="text-ink">{o.label}</span>
          </>
        )}
      </ToggleGroupPrimitive.Item>
    )
  })

  const rootClass = cn(layout === "list" ? "grid gap-3" : "flex flex-wrap gap-2", className)

  if (props.type === "single") {
    return (
      <ToggleGroupPrimitive.Root
        type="single"
        value={props.value ?? ""}
        // Radix sends "" when the selected item is tapped again; keep the choice
        onValueChange={(v) => v && props.onValueChange?.(v)}
        aria-label={props["aria-label"]}
        className={rootClass}
      >
        {items}
      </ToggleGroupPrimitive.Root>
    )
  }

  return (
    <ToggleGroupPrimitive.Root
      type="multiple"
      value={props.value ?? []}
      onValueChange={(v) => props.onValueChange?.(v)}
      aria-label={props["aria-label"]}
      className={rootClass}
    >
      {items}
    </ToggleGroupPrimitive.Root>
  )
}
