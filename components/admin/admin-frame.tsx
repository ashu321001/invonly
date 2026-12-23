"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ShieldIcon } from "lucide-react"
import { SignOutButton } from "@/components/auth/sign-out-button"
import { Wordmark } from "@/components/brand/wordmark"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useAccountReady, useAccountStore } from "@/lib/store/account"
import { cn } from "@/lib/utils"
import type { Me } from "@/lib/account/types"

/** Where the admin's own candidate journey stands */
function candidateHref(me: Me): string {
  const c = me.candidate
  if (!c) return "/join"
  if (c.decision === "accepted") return "/home"
  if (c.decision === "waitlist") return "/decision/waitlist"
  if (c.decision === "not_now") return "/decision/not-now"
  if (c.submittedAt) return c.verification ? "/review" : "/verify"
  return "/onboarding"
}

const nav = [
  { href: "/admin", label: "Applications" },
  { href: "/admin/recruiters", label: "Recruiters" },
  { href: "/admin/jobs", label: "Jobs" },
  { href: "/admin/invites", label: "Invites" },
  { href: "/admin/updates", label: "Updates" },
]

export function AdminFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const ready = useAccountReady()
  const me = useAccountStore((s) => s.me)

  return (
    <div className="flex min-h-dvh flex-1 flex-col">
      <header className="sticky top-0 z-30 border-b border-hairline bg-bg/85 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-[76rem] items-center gap-6 page-x py-3 lg:px-10">
          <Link href="/admin" className="flex items-center gap-2 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/30">
            <Wordmark />
            <span className="rounded-full border border-hairline-strong px-2 py-0.5 text-xs text-fg-muted">Admin</span>
          </Link>
          {me?.isAdmin && (
            <nav aria-label="Admin" className="-mx-1 flex gap-1 overflow-x-auto px-1">
              {nav.map((n) => {
                const on = n.href === "/admin" ? pathname === "/admin" || pathname.startsWith("/admin/candidates") : pathname.startsWith(n.href)
                return (
                  <Link
                    key={n.href}
                    href={n.href}
                    aria-current={on ? "page" : undefined}
                    className={cn(
                      "rounded-full px-3 py-1.5 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/30",
                      on ? "bg-white/[0.08] text-fg" : "text-fg-muted hover:text-fg"
                    )}
                  >
                    {n.label}
                  </Link>
                )
              })}
            </nav>
          )}
          <div className="ml-auto flex items-center gap-3">
            {me?.isAdmin && <span className="hidden text-sm text-fg-muted lg:inline">{me.email}</span>}
            {me?.isAdmin && (
              <Button asChild variant="ghost" size="sm">
                <Link href={candidateHref(me)}>View as candidate</Link>
              </Button>
            )}
            <SignOutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[76rem] flex-1 page-x pt-8 pb-20 lg:px-10">
        {!ready || !me ? (
          <div className="grid gap-4" aria-busy="true" aria-label="Loading">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-64 rounded-2xl" />
          </div>
        ) : me.isAdmin ? (
          children
        ) : (
          <div className="mx-auto max-w-md py-12 text-center">
            <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-lime/10">
              <ShieldIcon aria-hidden className="size-6 text-lime" />
            </span>
            <h1 className="mt-5 font-display text-h1">Admins only.</h1>
            <p className="mt-3 text-fg-soft">
              {me.signedIn ? `${me.email} isn’t an admin account.` : "Sign in with an admin email to review applications."}
            </p>
            {!me.signedIn && (
              <Button asChild size="lg" className="mt-7">
                <Link href="/login">Sign in</Link>
              </Button>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
