import { CheckIcon } from "lucide-react"
import { cn } from "@/lib/utils"

export type TimelineStep = {
  label: string
  detail?: string
  state: "done" | "current" | "upcoming"
}

/** A vertical list of steps, with a hairline joining them. */
export function StatusTimeline({ steps, className }: { steps: TimelineStep[]; className?: string }) {
  return (
    <ol className={cn("grid", className)}>
      {steps.map((s, i) => (
        <li key={s.label} className="relative flex gap-4 pb-6 last:pb-0" aria-current={s.state === "current" ? "step" : undefined}>
          {i < steps.length - 1 && (
            <span
              aria-hidden
              className={cn("absolute top-7 bottom-1 left-[0.6875rem] w-px", s.state === "done" ? "bg-lime/40" : "bg-line")}
            />
          )}
          <span
            className={cn(
              "relative flex size-6 shrink-0 items-center justify-center rounded-full border text-xs",
              s.state === "done" && "border-lime bg-lime text-on-lime",
              s.state === "current" && "border-oxblood bg-paper",
              s.state === "upcoming" && "border-ink/20 bg-paper"
            )}
          >
            {s.state === "done" && <CheckIcon aria-hidden className="size-3.5" strokeWidth={2.5} />}
            {s.state === "current" && (
              <span aria-hidden className="size-2 rounded-full bg-oxblood motion-safe:animate-pulse" />
            )}
          </span>
          <div className="min-w-0 pt-0.5">
            <p className={cn("text-[0.9375rem]", s.state === "upcoming" ? "text-ink-muted" : "font-medium text-ink")}>
              {s.label}
              <span className="sr-only">
                {s.state === "done" ? " (done)" : s.state === "current" ? " (in progress)" : " (not yet)"}
              </span>
            </p>
            {s.detail && <p className="mt-0.5 text-sm leading-relaxed text-ink-muted">{s.detail}</p>}
          </div>
        </li>
      ))}
    </ol>
  )
}
