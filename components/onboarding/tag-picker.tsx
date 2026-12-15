"use client"

import * as React from "react"
import { XIcon } from "lucide-react"
import { SuggestInput } from "./suggest-input"

/** Pick several values (skills, blocked companies) with suggestions and free text. */
export function TagPicker({
  id,
  value,
  onValueChange,
  options,
  max,
  placeholder,
  itemLabel = "item",
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
}: {
  id?: string
  value: string[]
  onValueChange: (value: string[]) => void
  options: string[]
  max?: number
  placeholder?: string
  /** Used in "Remove {itemLabel} X" button labels */
  itemLabel?: string
  "aria-describedby"?: string
  "aria-invalid"?: true
}) {
  const [query, setQuery] = React.useState("")
  const full = max !== undefined && value.length >= max

  function add(v: string) {
    const clean = v.trim()
    // Prefer the canonical spelling from the options list
    const canonical = options.find((o) => o.toLowerCase() === clean.toLowerCase()) ?? clean
    if (!clean || full || value.some((x) => x.toLowerCase() === clean.toLowerCase())) {
      setQuery("")
      return
    }
    onValueChange([...value, canonical])
    setQuery("")
  }

  return (
    <div className="grid gap-3">
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label={`Chosen ${itemLabel}s`}>
          {value.map((v) => (
            <li
              key={v}
              className="inline-flex h-9 items-center gap-1 rounded-full border border-ink/15 bg-paper pr-1 pl-3.5 text-sm text-ink"
            >
              {v}
              <button
                type="button"
                onClick={() => onValueChange(value.filter((x) => x !== v))}
                aria-label={`Remove ${itemLabel} ${v}`}
                className="flex size-7 items-center justify-center rounded-full text-ink-muted outline-none hover:bg-bone hover:text-ink focus-visible:ring-3 focus-visible:ring-ring/20"
              >
                <XIcon className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <SuggestInput
        id={id}
        value={query}
        onValueChange={setQuery}
        onPick={add}
        options={options}
        exclude={value}
        disabled={full}
        placeholder={full ? `That’s the maximum of ${max}` : placeholder}
        aria-describedby={describedBy}
        aria-invalid={invalid}
        onKeyDown={(e) => {
          if (e.key === "Backspace" && !query && value.length) {
            onValueChange(value.slice(0, -1))
          }
        }}
      />
    </div>
  )
}
