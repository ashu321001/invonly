import Link from "next/link"
import { ArrowRightIcon, ClockIcon, MapPinIcon, WalletIcon } from "lucide-react"
import { functionLabels } from "@/lib/format-labels"
import { jobExperience, jobPay, jobPlace } from "@/lib/jobs"
import { cn } from "@/lib/utils"
import type { Job } from "@/types/job"

/** A job in a list: title, company, the pay and where */
export function JobCard({ job, href = `/jobs/${job.slug}`, aside, className }: { job: Job; href?: string; aside?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("panel group relative flex flex-col gap-3 rounded-2xl p-5 transition-colors hover:border-hairline-strong", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-fg-muted">{job.companyName}</p>
          <h3 className="mt-0.5 font-display text-xl tracking-[-0.03em]">
            <Link href={href} className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-3 focus-visible:after:ring-ring/30">
              {job.title}
            </Link>
          </h3>
        </div>
        <ArrowRightIcon aria-hidden className="mt-1 size-4 shrink-0 text-fg-muted transition-transform group-hover:translate-x-0.5" />
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-fg-soft">
        <li className="inline-flex items-center gap-1.5">
          <WalletIcon aria-hidden className="size-4 text-lime" /> {jobPay(job)}
        </li>
        <li className="inline-flex items-center gap-1.5">
          <MapPinIcon aria-hidden className="size-4 text-fg-muted" /> {jobPlace(job)}
        </li>
        <li className="inline-flex items-center gap-1.5">
          <ClockIcon aria-hidden className="size-4 text-fg-muted" /> {jobExperience(job)}
        </li>
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-full border border-hairline-strong px-2.5 py-0.5 text-xs text-fg-muted">{functionLabels[job.function]}</span>
        {aside && <div className="relative z-10">{aside}</div>}
      </div>
    </div>
  )
}
