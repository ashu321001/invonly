"use client"

import * as React from "react"
import { Loader2Icon } from "lucide-react"
import { toast } from "sonner"
import { adminAddCredits, adminDecideRecruiter, adminListRecruiters, type RecruiterRow } from "@/app/_actions/admin"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

const statusBadge = {
  pending_verification: <Badge variant="caution">Pending</Badge>,
  verified: <Badge variant="positive">Verified</Badge>,
  rejected: <Badge variant="destructive">Declined</Badge>,
}

export function RecruiterQueue() {
  const [filter, setFilter] = React.useState<"pending" | "all">("pending")
  const [rows, setRows] = React.useState<RecruiterRow[] | null>(null)
  const [error, setError] = React.useState<string>()
  const [tick, setTick] = React.useState(0)

  React.useEffect(() => {
    let gone = false
    adminListRecruiters(filter)
      .then((r) => !gone && (r.ok ? setRows(r.rows) : setError(r.error)))
      .catch(() => !gone && setError("Couldn’t load recruiters."))
    return () => {
      gone = true
    }
  }, [filter, tick])

  return (
    <div className="grid gap-7">
      <header>
        <p className="text-sm font-semibold text-lime">Admin</p>
        <h1 className="mt-1 font-display text-h1">Recruiters</h1>
        <p className="mt-2 text-fg-muted">
          Check the company domain, that it’s a real hiring company, and that the person works there. Then verify or decline.
        </p>
      </header>
      <div role="tablist" aria-label="Filter recruiters" className="flex gap-1">
        {(["pending", "all"] as const).map((f) => (
          <button
            key={f}
            type="button"
            role="tab"
            aria-selected={filter === f}
            onClick={() => {
              setRows(null)
              setFilter(f)
            }}
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/30",
              filter === f ? "border-lime/40 bg-lime/10 text-lime" : "border-hairline text-fg-muted hover:text-fg"
            )}
          >
            {f === "pending" ? "To verify" : "All"}
          </button>
        ))}
      </div>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      {!rows ? (
        <Skeleton className="h-40 rounded-2xl" />
      ) : rows.length === 0 ? (
        <p className="panel rounded-2xl p-8 text-center text-fg-muted">Nothing to verify.</p>
      ) : (
        <ul className="grid gap-3">
          {rows.map((r) => (
            <RecruiterCard key={r.id} row={r} onDone={() => setTick((t) => t + 1)} />
          ))}
        </ul>
      )}
    </div>
  )
}

function RecruiterCard({ row, onDone }: { row: RecruiterRow; onDone: () => void }) {
  const [note, setNote] = React.useState(row.decision_note ?? "")
  const [pending, setPending] = React.useState<"verified" | "rejected" | null>(null)
  const [credits, setCredits] = React.useState(row.credits)
  const [delta, setDelta] = React.useState("10")

  async function grant() {
    const n = Number(delta)
    if (!Number.isInteger(n) || n === 0) return toast("Enter a whole number, e.g. 10 or -5.")
    const r = await adminAddCredits({ id: row.id, delta: n, reason: "admin" }).catch(() => null)
    if (!r || !r.ok) return toast(r ? r.error : "That didn’t save. Try again.")
    setCredits(r.credits)
    toast(`${n > 0 ? "Added" : "Removed"} ${Math.abs(n)} credits. Balance ${r.credits}.`)
  }

  async function decide(status: "verified" | "rejected") {
    setPending(status)
    const r = await adminDecideRecruiter({ id: row.id, status, note }).catch(() => null)
    setPending(null)
    if (!r || !r.ok) return toast(r ? r.error : "That didn’t save. Try again.")
    toast(status === "verified" ? "Verified. Email sent." : "Declined. Email sent.")
    onDone()
  }

  return (
    <li className="panel grid gap-4 rounded-2xl p-5 md:grid-cols-[1fr_22rem]">
      <div>
        <p className="flex flex-wrap items-center gap-2 font-semibold">
          {row.company_name} {statusBadge[row.status]}
        </p>
        <p className="mt-1 text-sm text-fg-soft">
          {row.name}
          {row.title && `, ${row.title}`} · {row.work_email}
        </p>
        <p className="mt-1 text-sm text-fg-muted">
          Domain{" "}
          <a href={`https://${row.company_domain}`} target="_blank" rel="noreferrer" className="underline underline-offset-4">
            {row.company_domain}
          </a>
          {row.hires_for.length > 0 && ` · hires ${row.hires_for.join(", ")}`}
          {row.company?.hiringVolume && ` · ${row.company.hiringVolume} in 3 months`} · asked{" "}
          {new Date(row.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
        </p>
      </div>
      <div className="grid gap-2">
        <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note (required to decline)" aria-label="Note for the recruiter" />
        {row.status === "verified" && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-fg-muted">
              Credits <span className="font-semibold text-fg tabular-nums">{credits}</span>
            </span>
            <Input className="w-20" inputMode="numeric" value={delta} onChange={(e) => setDelta(e.target.value)} aria-label="Credits to add or remove" />
            <Button size="sm" variant="outline" onClick={grant}>
              Add
            </Button>
          </div>
        )}
        <div className="flex gap-2">
          <Button className="flex-1" disabled={!!pending} onClick={() => decide("verified")}>
            {pending === "verified" && <Loader2Icon className="animate-spin" />} {row.status === "verified" ? "Re-send verified" : "Verify"}
          </Button>
          <Button variant="outline" className="flex-1" disabled={!!pending} onClick={() => decide("rejected")}>
            {pending === "rejected" && <Loader2Icon className="animate-spin" />} Decline
          </Button>
        </div>
      </div>
    </li>
  )
}
