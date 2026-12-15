"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { MonthYear as MonthYearValue } from "@/types/profile"

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

/** Two selects side by side: month and year. */
export function MonthYear({
  id,
  value,
  onValueChange,
  fromYear = 2005,
  toYear = 2026,
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
}: {
  id?: string
  value: MonthYearValue | undefined
  onValueChange: (v: MonthYearValue) => void
  fromYear?: number
  toYear?: number
  "aria-describedby"?: string
  "aria-invalid"?: true
}) {
  const years = Array.from({ length: toYear - fromYear + 1 }, (_, i) => toYear - i)
  return (
    <div className="grid grid-cols-2 gap-3">
      <Select
        value={value ? String(value.month) : undefined}
        onValueChange={(m) => onValueChange({ month: Number(m), year: value?.year ?? toYear })}
      >
        <SelectTrigger id={id} aria-label="Month" aria-describedby={describedBy} aria-invalid={invalid}>
          <SelectValue placeholder="Month" />
        </SelectTrigger>
        <SelectContent>
          {MONTHS.map((m, i) => (
            <SelectItem key={m} value={String(i + 1)}>
              {m}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={value ? String(value.year) : undefined}
        onValueChange={(y) => onValueChange({ month: value?.month ?? 1, year: Number(y) })}
      >
        <SelectTrigger aria-label="Year" aria-invalid={invalid}>
          <SelectValue placeholder="Year" />
        </SelectTrigger>
        <SelectContent className="max-h-72">
          {years.map((y) => (
            <SelectItem key={y} value={String(y)}>
              {y}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
