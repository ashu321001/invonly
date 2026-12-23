"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRightIcon, Loader2Icon } from "lucide-react"
import { confirmSignIn, requestSignInCode } from "@/app/_actions/account"
import { CodeForm } from "@/components/auth/code-form"
import { Eyebrow } from "@/components/brand/eyebrow"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { clearLocalData } from "@/lib/account/apply"
import { Turnstile, turnstileOn } from "@/components/auth/turnstile"

export function LoginForm() {
  const id = React.useId()
  const [email, setEmail] = React.useState("")
  const [sentTo, setSentTo] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string>()
  const [pending, setPending] = React.useState(false)
  const [unavailable, setUnavailable] = React.useState(false)
  const [human, setHuman] = React.useState("")

  async function send(e: React.FormEvent) {
    e.preventDefault()
    const value = email.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return setError("Enter a valid email address.")
    if (turnstileOn && !human) return setError("One second: we’re checking you’re not a bot. Try again in a moment.")
    setPending(true)
    setError(undefined)
    const res = await requestSignInCode(value, human)
    setPending(false)
    if (!res.ok) return setError(res.error)
    if (!res.live) return setUnavailable(true)
    setSentTo(value)
  }

  if (unavailable) {
    return (
      <section>
        <Eyebrow rule>Sign in</Eyebrow>
        <h1 className="mt-6 font-display text-h1">Sign-in is switched off here.</h1>
        <p className="mt-4 text-lede text-ink-soft">
          This copy of InvOnly runs without email, so accounts live in this browser. Continue where you left off.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/home">Go to my profile</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/join">Apply to join</Link>
          </Button>
        </div>
      </section>
    )
  }

  if (sentTo) {
    return (
      <section>
        <Eyebrow rule tone="accent">
          Check your email
        </Eyebrow>
        <h1 className="mt-6 font-display text-h1">Enter your code.</h1>
        <div className="mt-8">
          <CodeForm
            email={sentTo}
            submitLabel="Sign in"
            onVerify={async (code) => {
              const res = await confirmSignIn(sentTo, code)
              if (!res.ok) return res.error
              // A different person may have used this browser: start clean, then load from the server
              clearLocalData()
              window.location.assign(res.next)
            }}
            onResend={async () => {
              const res = await requestSignInCode(sentTo)
              return res.ok ? undefined : res.error
            }}
            onChangeEmail={() => setSentTo(null)}
          />
        </div>
      </section>
    )
  }

  return (
    <section>
      <Eyebrow rule>Members, applicants and recruiters</Eyebrow>
      <h1 className="mt-6 font-display text-h1">Sign in.</h1>
      <p className="mt-4 text-lede text-ink-soft">No password. We’ll email you a 6-digit code.</p>
      <form onSubmit={send} noValidate className="mt-10 grid gap-5">
        <div className="grid gap-2">
          <Label htmlFor={id}>Email</Label>
          <Input
            id={id}
            type="email"
            autoComplete="email"
            autoFocus
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={!!error || undefined}
            aria-describedby={error ? `${id}-error` : undefined}
          />
          {error && (
            <p id={`${id}-error`} role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
        </div>
        <Turnstile onToken={setHuman} />
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? <Loader2Icon className="animate-spin" /> : null} Email me a code {!pending && <ArrowRightIcon />}
        </Button>
      </form>
      <p className="mt-8 text-sm text-ink-muted">
        New here?{" "}
        <Link href="/join" className="font-medium text-ink underline underline-offset-4">
          Apply to join
        </Link>{" "}
        or{" "}
        <Link href="/hire/sign-up" className="font-medium text-ink underline underline-offset-4">
          get recruiter access
        </Link>
        .
      </p>
    </section>
  )
}
