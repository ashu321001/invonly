"use client"

import * as React from "react"
import Link from "next/link"
import { reportClientError } from "@/app/_actions/report"
import { Button } from "@/components/ui/button"

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  React.useEffect(() => {
    const message = error instanceof Error ? error.message : String(error)
    void reportClientError(message, window.location.pathname).catch(() => {})
  }, [error])

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center page-x py-16 text-center">
      <h1 className="font-display text-h1">Something went wrong.</h1>
      <p className="mt-3 text-fg-soft">
        We’ve been told about it. Your saved progress is safe. Try again, or go back to the start.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <Button onClick={() => retry()}>Try again</Button>
        <Button asChild variant="outline">
          <Link href="/">Home</Link>
        </Button>
      </div>
    </main>
  )
}
