"use client"

import * as React from "react"
import { CopyIcon, Loader2Icon } from "lucide-react"
import { toast } from "sonner"
import { adminCreateInvites, adminListInvites, type AdminInvite } from "@/app/_actions/invites"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"

export function InvitesPanel() {
  const [rows, setRows] = React.useState<AdminInvite[] | null>(null)
  const [error, setError] = React.useState<string>()
  const [tick, setTick] = React.useState(0)
  const [count, setCount] = React.useState(5)
  const [maxUses, setMaxUses] = React.useState(1)
  const [note, setNote] = React.useState("")
  const [busy, setBusy] = React.useState(false)

  React.useEffect(() => {
    let gone = false
    adminListInvites()
      .then((r) => !gone && (r.ok ? setRows(r.rows) : setError(r.error)))
      .catch(() => !gone && setError("Couldn’t load invite codes."))
    return () => {
      gone = true
    }
  }, [tick])

  async function create(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    const r = await adminCreateInvites({ count, maxUses, note }).catch(() => null)
    setBusy(false)
    if (!r?.ok) return toast.error(r?.error ?? "Couldn’t create codes.")
    toast.success(`Created ${r.codes.length} ${r.codes.length === 1 ? "code" : "codes"}.`)
    setNote("")
    setTick((t) => t + 1)
  }

  function copy(code: string) {
    navigator.clipboard
      .writeText(`${window.location.origin}/join?code=${code}`)
      .then(() => toast.success("Invite link copied."))
      .catch(() => toast.error("Couldn’t copy."))
  }

  return (
    <div className="grid gap-8">
      <header>
        <p className="text-sm font-semibold text-lime">Admin</p>
        <h1 className="mt-1 font-display text-h1">Invite codes</h1>
        <p className="mt-2 text-fg-muted">
          Create codes for people you invite yourself. Each accepted member also gets 3 codes of their own, listed here too.
        </p>
      </header>

      <form onSubmit={create} className="panel grid gap-4 rounded-2xl p-5 sm:grid-cols-[6rem_6rem_1fr_auto] sm:items-end sm:p-6">
        <div className="grid gap-2">
          <Label htmlFor="i-count">How many</Label>
          <Input id="i-count" type="number" min={1} max={50} value={count} onChange={(e) => setCount(Math.max(1, Math.min(50, Number(e.target.value) || 1)))} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="i-uses">Uses each</Label>
          <Input id="i-uses" type="number" min={1} max={1000} value={maxUses} onChange={(e) => setMaxUses(Math.max(1, Math.min(1000, Number(e.target.value) || 1)))} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="i-note">Note (optional)</Label>
          <Input id="i-note" maxLength={120} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. LinkedIn post, Dec" />
        </div>
        <Button type="submit" disabled={busy}>
          {busy && <Loader2Icon className="animate-spin" />}
          Create codes
        </Button>
      </form>

      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      {!rows ? (
        <Skeleton className="h-40 rounded-2xl" />
      ) : rows.length === 0 ? (
        <p className="panel rounded-2xl p-8 text-center text-fg-muted">No codes yet.</p>
      ) : (
        <div className="panel overflow-x-auto rounded-2xl">
          <table className="w-full text-sm">
            <thead className="text-left text-fg-muted">
              <tr className="border-b border-hairline">
                <th className="px-4 py-3 font-medium">Code</th>
                <th className="px-4 py-3 font-medium">Used</th>
                <th className="px-4 py-3 font-medium">Owner</th>
                <th className="px-4 py-3 font-medium">Note</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.code} className="border-b border-hairline last:border-0">
                  <td className="px-4 py-3 font-mono">{r.code}</td>
                  <td className="px-4 py-3 tabular-nums">
                    {r.uses} / {r.max_uses}
                  </td>
                  <td className="px-4 py-3">{r.owner ?? "InvOnly team"}</td>
                  <td className="px-4 py-3 text-fg-muted">{r.note ?? ""}</td>
                  <td className="px-4 py-3 text-right">
                    <Button size="sm" variant="ghost" onClick={() => copy(r.code)} aria-label={`Copy invite link for ${r.code}`}>
                      <CopyIcon />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
