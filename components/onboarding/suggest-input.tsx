"use client"

import * as React from "react"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

/**
 * A text input with an inline list of suggestions (ARIA combobox pattern).
 * Free text is always allowed; suggestions only speed things up.
 */
export function SuggestInput({
  value,
  onValueChange,
  onPick,
  options,
  exclude = [],
  maxSuggestions = 6,
  className,
  onKeyDown,
  ...inputProps
}: Omit<React.ComponentProps<typeof Input>, "value" | "onChange"> & {
  value: string
  onValueChange: (value: string) => void
  /** Called when a suggestion is chosen (or Enter is pressed on free text) */
  onPick?: (value: string) => void
  options: string[]
  exclude?: string[]
  maxSuggestions?: number
}) {
  const [open, setOpen] = React.useState(false)
  const [active, setActive] = React.useState(-1)
  const listId = React.useId()

  const q = value.trim().toLowerCase()
  const excluded = new Set(exclude.map((e) => e.toLowerCase()))
  const matches = q
    ? options
        .filter((o) => !excluded.has(o.toLowerCase()) && o.toLowerCase().includes(q))
        .sort((a, b) => Number(!a.toLowerCase().startsWith(q)) - Number(!b.toLowerCase().startsWith(q)))
        .slice(0, maxSuggestions)
    : []
  const showList = open && matches.length > 0 && !(matches.length === 1 && matches[0].toLowerCase() === q)

  function pick(v: string) {
    if (onPick) onPick(v)
    else onValueChange(v)
    setOpen(false)
    setActive(-1)
  }

  return (
    <div className="relative">
      <Input
        {...inputProps}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={showList}
        aria-controls={showList ? listId : undefined}
        aria-activedescendant={showList && active >= 0 ? `${listId}-${active}` : undefined}
        autoComplete="off"
        value={value}
        className={className}
        onChange={(e) => {
          onValueChange(e.target.value)
          setOpen(true)
          setActive(-1)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && matches.length) {
            e.preventDefault()
            setOpen(true)
            setActive((a) => (a + 1) % matches.length)
          } else if (e.key === "ArrowUp" && matches.length) {
            e.preventDefault()
            setActive((a) => (a <= 0 ? matches.length - 1 : a - 1))
          } else if (e.key === "Enter") {
            if (showList && active >= 0) {
              e.preventDefault()
              pick(matches[active])
            } else if (onPick && value.trim()) {
              e.preventDefault()
              pick(value.trim())
            }
          } else if (e.key === "Escape") {
            setOpen(false)
          }
          onKeyDown?.(e)
        }}
      />
      {showList && (
        <ul
          id={listId}
          role="listbox"
          className="absolute inset-x-0 top-full z-30 mt-1.5 overflow-hidden rounded-input border border-line bg-paper py-1 shadow-float"
        >
          {matches.map((m, i) => (
            <li
              key={m}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              // Keep focus in the input so blur doesn't close the list first
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => pick(m)}
              onMouseEnter={() => setActive(i)}
              className={cn(
                "cursor-pointer px-3.5 py-2.5 text-[0.9375rem] text-ink",
                i === active && "bg-bone"
              )}
            >
              {m}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
