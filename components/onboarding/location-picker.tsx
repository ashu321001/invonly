"use client"

import * as React from "react"
import { CheckIcon, PlusIcon } from "lucide-react"
import { MAX_LOCATIONS, allLocations, popularLocations } from "@/data/locations"
import { cn } from "@/lib/utils"
import { SuggestInput } from "./suggest-input"

/**
 * Where someone is open to working: one-tap chips for popular places, and a
 * search for any city or country in India or abroad (free text allowed).
 */
export function LocationPicker({
  id,
  value,
  onValueChange,
  max = MAX_LOCATIONS,
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
}: {
  id?: string
  value: string[]
  onValueChange: (value: string[]) => void
  max?: number
  "aria-describedby"?: string
  "aria-invalid"?: true
}) {
  const [query, setQuery] = React.useState("")
  const full = value.length >= max
  const has = (l: string) => value.some((v) => v.toLowerCase() === l.toLowerCase())
  const extras = value.filter((v) => !popularLocations.some((p) => p.toLowerCase() === v.toLowerCase()))

  function toggle(l: string) {
    if (has(l)) onValueChange(value.filter((v) => v.toLowerCase() !== l.toLowerCase()))
    else if (!full) onValueChange([...value, l])
  }
  function add(raw: string) {
    const clean = raw.trim()
    setQuery("")
    if (!clean || full || has(clean)) return
    // Enter on a partial name picks the best suggestion; anything unknown is kept as typed
    const q = clean.toLowerCase()
    const match =
      allLocations.find((o) => o.toLowerCase() === q) ??
      allLocations.find((o) => o.toLowerCase().startsWith(q) && !has(o)) ??
      clean
    if (!has(match)) onValueChange([...value, match])
  }

  const chip = (l: string) => {
    const on = has(l)
    return (
      <button
        key={l}
        type="button"
        aria-pressed={on}
        disabled={!on && full}
        onClick={() => toggle(l)}
        className={cn(
          "inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-[0.9375rem] transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-40",
          on
            ? "border-lime/60 bg-lime/[0.06] text-lime"
            : "border-hairline bg-surface text-fg hover:border-hairline-strong hover:bg-elevated"
        )}
      >
        {on ? <CheckIcon aria-hidden className="size-3.5" /> : <PlusIcon aria-hidden className="size-3.5 text-fg-muted" />}
        {l}
      </button>
    )
  }

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Locations">
        {popularLocations.map(chip)}
        {extras.map(chip)}
      </div>
      <SuggestInput
        id={id}
        value={query}
        onValueChange={setQuery}
        onPick={add}
        options={allLocations}
        exclude={value}
        disabled={full}
        placeholder={full ? `That’s the maximum of ${max}` : "Search any city or country"}
        aria-describedby={describedBy}
        aria-invalid={invalid}
      />
    </div>
  )
}
