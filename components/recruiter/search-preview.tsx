import { LockIcon, SlidersHorizontalIcon, SparklesIcon } from "lucide-react"
import { Avatar } from "@/components/brand/profile-card"
import { sampleCards } from "@/data/sample-candidates"

/** A static picture of recruiter search for the landing page. Fictional people. */
export function SearchPreview() {
  return (
    <div className="panel relative overflow-hidden rounded-[22px] p-4 shadow-card sm:p-5" aria-label="Example search results">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex h-9 flex-1 items-center gap-2 rounded-[10px] border border-hairline-strong bg-bg/60 px-3 text-sm text-fg-soft">
          <SparklesIcon aria-hidden className="size-4 text-lime" /> Engineering manager · Singapore or remote
        </span>
        <span className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-hairline px-3 text-sm text-fg-muted">
          <SlidersHorizontalIcon aria-hidden className="size-4" /> ≤ ₹130 L
        </span>
      </div>
      <p className="mt-4 text-xs text-fg-muted">3 matches both ways · 6 more fit but want something else</p>
      <ul className="mt-3 grid gap-2.5">
        {sampleCards.map((c, i) => (
          <li key={c.candidateId} className="flex items-center gap-3 rounded-2xl border border-hairline bg-elevated/70 p-3">
            <Avatar name={c.name} className="size-10 text-sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{c.name}</p>
              <p className="truncate text-xs text-fg-muted">
                {c.headline} at {c.employer} · {c.experienceYears === 1 ? "1 yr" : `${c.experienceYears} yrs`}
              </p>
            </div>
            {i === 0 ? (
              <span className="rounded-full bg-positive/10 px-2.5 py-1 text-xs font-medium text-positive">Unlocked</span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full border border-lime/40 bg-lime/10 px-2.5 py-1 text-xs font-medium text-lime">
                <LockIcon aria-hidden className="size-3" /> 1 credit
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
