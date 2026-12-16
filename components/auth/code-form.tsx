"use client"

import * as React from "react"
import { Loader2Icon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const RESEND_SECONDS = 30

/**
 * Enter the 6-digit code we emailed. `onVerify` returns an error message, or
 * nothing when it worked (the caller then moves on).
 */
export function CodeForm({
  email,
  onVerify,
  onResend,
  onChangeEmail,
  submitLabel = "Continue",
}: {
  email: string
  onVerify: (code: string) => Promise<string | void>
  onResend: () => Promise<string | void>
  onChangeEmail: () => void
  submitLabel?: string
}) {
  const id = React.useId()
  const [code, setCode] = React.useState("")
  const [error, setError] = React.useState<string>()
  const [pending, setPending] = React.useState(false)
  const [sentAt, setSentAt] = React.useState(() => Date.now())
  const [now, setNow] = React.useState(() => Date.now())

  React.useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  const wait = Math.max(0, RESEND_SECONDS - Math.floor((now - sentAt) / 1000))

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!/^\d{6}$/.test(code)) return setError("Enter all six digits.")
    setPending(true)
    setError(undefined)
    const problem = await onVerify(code)
    if (problem) {
      setError(problem)
      setPending(false)
    }
  }

  async function resend() {
    setError(undefined)
    const problem = await onResend()
    if (problem) setError(problem)
    else {
      setSentAt(Date.now())
      setCode("")
    }
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-5">
      <p className="text-ink-soft">
        We’ve sent a 6-digit code to <span className="font-medium text-ink">{email}</span>. It expires in 10 minutes.
        Check spam if you don’t see it.
      </p>
      <div className="grid gap-2">
        <Label htmlFor={id}>Code</Label>
        <Input
          id={id}
          autoFocus
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="••••••"
          className="h-14 text-center font-mono text-2xl tracking-[0.5em]"
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          aria-invalid={!!error || undefined}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        {error && (
          <p id={`${id}-error`} role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </div>
      <Button type="submit" size="lg" disabled={pending}>
        {pending && <Loader2Icon className="animate-spin" />} {submitLabel}
      </Button>
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <Button type="button" variant="link" className="h-auto p-0 text-ink-muted" onClick={onChangeEmail}>
          Use a different email
        </Button>
        <Button type="button" variant="link" className="h-auto p-0" disabled={wait > 0} onClick={resend}>
          {wait > 0 ? `Resend in ${wait}s` : "Resend code"}
        </Button>
      </div>
    </form>
  )
}
