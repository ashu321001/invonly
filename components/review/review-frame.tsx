"use client"

import * as React from "react"
import Link from "next/link"
import { Eyebrow } from "@/components/brand/eyebrow"
import { Wordmark } from "@/components/brand/wordmark"
import { Skeleton } from "@/components/ui/skeleton"
import { useJoinHydrated, useJoinStore } from "@/lib/store/join"
import { useOnboardingHydrated } from "@/lib/store/onboarding"
import { useReviewHydrated } from "@/lib/store/review"
import { useAccountReady } from "@/lib/store/account"
import { PreviewControls } from "./preview-controls"

/** Shell for verification, review status and decisions. Waits for saved state. */
export function ReviewFrame({ children }: { children: React.ReactNode }) {
  const a = useOnboardingHydrated()
  const b = useJoinHydrated()
  const c = useReviewHydrated()
  const d = useAccountReady()
  const ready = a && b && c && d
  const name = useJoinStore((s) => s.account?.name)

  return (
    <div className="flex min-h-dvh flex-1 flex-col">
      <header className="border-b border-line">
        <div className="mx-auto flex w-full max-w-page items-center justify-between gap-4 page-x py-4">
          <Link href="/" className="rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/25">
            <Wordmark />
          </Link>
          {ready && name && <p className="text-sm text-ink-muted">{name}</p>}
        </div>
      </header>

      <main className="mx-auto w-full max-w-[38rem] flex-1 page-x py-10 pb-24 md:py-16">
        {ready ? (
          children
        ) : (
          <div className="grid gap-4" aria-busy="true" aria-label="Loading">
            <Skeleton className="h-4 w-32 bg-bone" />
            <Skeleton className="h-10 w-3/4 bg-bone" />
            <Skeleton className="h-5 w-full bg-bone" />
            <Skeleton className="mt-8 h-40 w-full bg-bone" />
          </div>
        )}
      </main>

      {ready && <PreviewControls />}
    </div>
  )
}

/** Eyebrow + title + lede, shared by the review screens. */
export function ReviewIntro({
  eyebrow,
  title,
  children,
  tone = "accent",
}: {
  eyebrow: string
  title: React.ReactNode
  children?: React.ReactNode
  tone?: "accent" | "muted"
}) {
  return (
    <header>
      <Eyebrow rule tone={tone}>
        {eyebrow}
      </Eyebrow>
      <h1 className="mt-5 font-display text-h1">{title}</h1>
      {children && <div className="mt-4 grid gap-3 text-lede text-ink-soft">{children}</div>}
    </header>
  )
}
