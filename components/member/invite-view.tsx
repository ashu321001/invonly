"use client"

import * as React from "react"
import { CheckIcon, CopyIcon, Share2Icon } from "lucide-react"
import { toast } from "sonner"
import { getMyInvites, type MyInvites } from "@/app/_actions/invites"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useAccountStore } from "@/lib/store/account"
import { useJoinStore } from "@/lib/store/join"
import { MemberHeading } from "./member-frame"

type State = { state: "loading" } | { state: "error"; error: string } | { state: "ready"; data: Omit<MyInvites, "ok" | "live">; demo: boolean }

/** Sample codes for the demo, when there is no database behind the app */
const DEMO: Omit<MyInvites, "ok" | "live"> = {
  shareBase: "https://invonly.in/join",
  codes: [
    { code: "IO-7QXR", uses: 0, maxUses: 1 },
    { code: "IO-K4MT", uses: 0, maxUses: 1 },
    { code: "IO-2HWP", uses: 1, maxUses: 1 },
  ],
  joined: [{ firstName: "Rahul", status: "applied" }],
}

function useInvites(): State {
  const live = useAccountStore((s) => s.me?.mode === "live" && s.me.signedIn)
  const [res, setRes] = React.useState<State>({ state: "loading" })
  React.useEffect(() => {
    if (!live) return
    let gone = false
    getMyInvites()
      .then((r) => {
        if (gone) return
        if (!r.ok) setRes({ state: "error", error: r.error })
        else if (r.live) setRes({ state: "ready", data: r, demo: false })
        else setRes({ state: "ready", data: DEMO, demo: true })
      })
      .catch(() => !gone && setRes({ state: "error", error: "We couldn’t load your invites. Refresh to try again." }))
    return () => {
      gone = true
    }
  }, [live])
  return live ? res : { state: "ready", data: DEMO, demo: true }
}

export function InviteView() {
  const invites = useInvites()
  const first = useJoinStore((s) => s.account?.name.split(" ")[0])

  return (
    <div className="grid gap-10">
      <MemberHeading eyebrow="Invite friends" title="Bring in people you’d vouch for.">
        <p>
          InvOnly stays useful because everyone in it is strong. Each invite skips the queue for one person: they still
          go through review, but they come in with your name next to theirs.
        </p>
      </MemberHeading>

      {invites.state === "loading" && <Skeleton className="h-48 rounded-2xl" />}
      {invites.state === "error" && <p role="alert" className="text-danger">{invites.error}</p>}
      {invites.state === "ready" && (
        <>
          <section aria-labelledby="codes-h" className="grid gap-3">
            <h2 id="codes-h" className="font-semibold">
              Your invite codes
              <span className="ml-2 text-sm font-normal text-fg-muted">
                {invites.data.codes.filter((c) => c.uses < c.maxUses).length} of {invites.data.codes.length} left
              </span>
            </h2>
            <ul className="grid gap-3">
              {invites.data.codes.map((c) => (
                <CodeRow key={c.code} code={c} base={invites.data.shareBase} from={first} />
              ))}
            </ul>
            {invites.demo && (
              <p className="text-sm text-fg-muted">Preview: these are sample codes. Signed-in members get real ones.</p>
            )}
          </section>

          <section aria-labelledby="joined-h" className="panel rounded-2xl p-5">
            <h2 id="joined-h" className="font-semibold">Who joined with your codes</h2>
            {invites.data.joined.length === 0 ? (
              <p className="mt-2 text-sm text-fg-muted">No one yet. When a friend applies with your code, they’ll show here.</p>
            ) : (
              <ul className="mt-3 grid gap-2">
                {invites.data.joined.map((f, i) => (
                  <li key={`${f.firstName}-${i}`} className="flex items-center justify-between gap-3">
                    <span>{f.firstName}</span>
                    {f.status === "accepted" ? <Badge variant="positive">Member</Badge> : <Badge>Applied</Badge>}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <p className="text-sm leading-relaxed text-fg-muted">
            Invite people you’ve worked with and would hire again. Your codes never reveal anything about you beyond your
            first name and title.
          </p>
        </>
      )}
    </div>
  )
}

function CodeRow({ code, base, from }: { code: MyInvites["codes"][number]; base: string; from?: string }) {
  const used = code.uses >= code.maxUses
  const link = `${base}?code=${code.code}`
  const message = `${from ? `${from} invited you to` : "You’re invited to"} InvOnly, the premium candidate portal for product and engineering talent. Use code ${code.code}: ${link}`
  const [copied, setCopied] = React.useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      toast("Link copied.")
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast("Couldn’t copy. Long-press the code to copy it.")
    }
  }

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title: "InvOnly invite", text: message, url: link })
      } catch {
        // cancelled
      }
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank", "noopener")
    }
  }

  return (
    <li className="panel flex flex-wrap items-center gap-4 rounded-2xl px-5 py-4">
      <span className={used ? "font-mono text-lg tracking-wider text-fg-muted line-through" : "font-mono text-lg tracking-wider select-all"}>
        {code.code}
      </span>
      {used ? (
        <Badge>Used</Badge>
      ) : (
        <div className="ml-auto flex gap-2">
          <Button size="sm" variant="outline" onClick={copy}>
            {copied ? <CheckIcon /> : <CopyIcon />} Copy link
          </Button>
          <Button size="sm" onClick={share}>
            <Share2Icon /> Share
          </Button>
        </div>
      )}
    </li>
  )
}
