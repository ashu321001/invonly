"use client"

import * as React from "react"
import Link from "next/link"
import { toast } from "sonner"
import { adminCloseJob, adminListJobs, type AdminJobRow } from "@/app/_actions/admin"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

export function JobsPanel() {
  const [data, setData] = React.useState<{ rows: AdminJobRow[]; at: number } | null>(null)
  const rows = data?.rows ?? null
  const [error, setError] = React.useState<string>()
  const load = React.useCallback(() => {
    adminListJobs()
      .then((r) => (r.ok ? setData({ rows: r.rows, at: Date.now() }) : setError(r.error)))
      .catch(() => setError("Couldn’t load jobs."))
  }, [])
  React.useEffect(load, [load])
  const now = data?.at ?? 0

  async function close(id: string) {
    const r = await adminCloseJob(id).catch(() => null)
    if (!r || !r.ok) return toast(r ? r.error : "That didn’t save.")
    toast("Job closed.")
    load()
  }

  return (
    <div className="grid gap-7">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-lime">Admin</p>
          <h1 className="mt-1 font-display text-h1">Jobs</h1>
          <p className="mt-2 text-fg-muted">Every job posted. Jobs go live straight away; close anything that breaks the rules.</p>
        </div>
        <Button asChild>
          <Link href="/r/jobs/new">Post a job for a company</Link>
        </Button>
      </header>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      {!rows ? (
        <Skeleton className="h-40 rounded-2xl" />
      ) : rows.length === 0 ? (
        <p className="panel rounded-2xl p-8 text-center text-fg-muted">No jobs yet.</p>
      ) : (
        <ul className="grid gap-3">
          {rows.map((j) => {
            const open = j.status === "live" && new Date(j.expires_at).getTime() > now
            return (
              <li key={j.id} className="panel flex flex-col gap-3 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 font-semibold">
                    <Link href={`/jobs/${j.slug}`} target="_blank" className="underline-offset-4 hover:underline">
                      {j.title}
                    </Link>
                    {open ? <Badge variant="positive">Live</Badge> : <Badge variant="secondary">{j.status === "closed" ? "Closed" : "Expired"}</Badge>}
                    {j.confidential && <Badge variant="secondary">Confidential</Badge>}
                  </p>
                  <p className="mt-1 text-sm text-fg-muted">
                    {j.company_name} · {j.applicants} applicants · {j.views} views · posted{" "}
                    {new Date(j.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                  </p>
                </div>
                {open && (
                  <Button size="sm" variant="outline" onClick={() => void close(j.id)}>
                    Close
                  </Button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
