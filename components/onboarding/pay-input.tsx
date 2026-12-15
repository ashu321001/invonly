"use client"

import * as React from "react"
import { Input } from "@/components/ui/input"
import { formatINR, lakhsToRupees } from "@/lib/format"
import { cn } from "@/lib/utils"

/**
 * Pay in lakhs per year. Shows ₹ and "L / yr" around the number, and the
 * full figure in Indian grouping underneath (₹48,00,000 a year).
 */
export function PayInput({
  value,
  onValueChange,
  showFull = true,
  className,
  ...props
}: Omit<React.ComponentProps<typeof Input>, "value" | "onChange" | "type"> & {
  value: number | undefined
  onValueChange: (value: number | undefined) => void
  showFull?: boolean
}) {
  // Keep the raw text so "48." can be typed on the way to "48.5"
  const [text, setText] = React.useState(value === undefined ? "" : String(value))
  const [lastValue, setLastValue] = React.useState(value)
  if (value !== lastValue) {
    // Value changed from outside (e.g. reset): sync the text
    setLastValue(value)
    if (value !== parseLakhs(text)) setText(value === undefined ? "" : String(value))
  }

  return (
    <div className="grid gap-1.5">
      <div className="relative">
        <span aria-hidden className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-ink-muted">
          ₹
        </span>
        <Input
          {...props}
          type="text"
          inputMode="decimal"
          value={text}
          placeholder={props.placeholder ?? "0"}
          className={cn("pr-16 pl-8 tabular-nums", className)}
          onChange={(e) => {
            const raw = e.target.value.replace(/[^\d.]/g, "").replace(/^(\d*\.?\d{0,2}).*$/, "$1")
            setText(raw)
            const n = parseLakhs(raw)
            setLastValue(n)
            onValueChange(n)
          }}
        />
        <span aria-hidden className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm text-ink-muted">
          L / yr
        </span>
      </div>
      {showFull && value ? (
        <p className="text-sm text-ink-muted tabular-nums">{formatINR(lakhsToRupees(value))} a year</p>
      ) : null}
    </div>
  )
}

function parseLakhs(raw: string): number | undefined {
  if (!raw || raw === ".") return undefined
  const n = Number.parseFloat(raw)
  return Number.isFinite(n) ? n : undefined
}
