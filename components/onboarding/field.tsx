"use client"

import * as React from "react"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

type FieldControlProps = {
  id: string
  "aria-describedby"?: string
  "aria-invalid"?: true
}

/**
 * Label + control + hint/error, wired for screen readers. The control is a
 * render prop so it receives the right id and aria attributes.
 */
export function Field({
  label,
  optional,
  hint,
  error,
  className,
  children,
}: {
  label: React.ReactNode
  optional?: boolean
  hint?: React.ReactNode
  error?: string
  className?: string
  children: (props: FieldControlProps) => React.ReactNode
}) {
  const id = React.useId()
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const describedBy = [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ") || undefined

  return (
    <div className={cn("grid gap-2", className)}>
      <Label htmlFor={id} className="text-[0.9375rem]">
        {label}
        {optional && <span className="font-normal text-ink-muted"> · optional</span>}
      </Label>
      {children({ id, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined })}
      {error && (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      )}
      {hint && (
        <p id={hintId} className="text-sm leading-relaxed text-ink-muted">
          {hint}
        </p>
      )}
    </div>
  )
}

/** A labelled group of non-input controls (choice chips, switches). */
export function FieldGroup({
  label,
  optional,
  hint,
  error,
  className,
  children,
}: {
  label: React.ReactNode
  optional?: boolean
  hint?: React.ReactNode
  error?: string
  className?: string
  children: React.ReactNode
}) {
  const id = React.useId()
  return (
    <div role="group" aria-labelledby={`${id}-label`} className={cn("grid gap-3", className)} data-invalid={error ? true : undefined}>
      <div className="grid gap-1">
        <p id={`${id}-label`} className="text-[0.9375rem] font-medium text-ink">
          {label}
          {optional && <span className="font-normal text-ink-muted"> · optional</span>}
        </p>
        {hint && <p className="text-sm leading-relaxed text-ink-muted">{hint}</p>}
      </div>
      {children}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  )
}
