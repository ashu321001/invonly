import type { Metadata } from "next"
import { SiteFooter } from "@/components/marketing/site-footer"
import { SiteHeader } from "@/components/marketing/site-header"
import { JobsBoard } from "@/components/jobs/jobs-board"
import { listLiveJobs } from "@/lib/server/jobs"

export const metadata: Metadata = {
  title: "Jobs with real pay ranges",
  description:
    "Premium product, engineering, data, design and business roles in India and abroad. Every job shows its pay range, every recruiter is verified, and there are no spam calls.",
  alternates: { canonical: "/jobs" },
}

export default async function JobsPage() {
  const jobs = await listLiveJobs()
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-page flex-1 page-x pt-12 pb-24 md:pt-16">
        <p className="text-sm font-semibold text-lime">Jobs</p>
        <h1 className="mt-2 font-display text-h1">Roles with the pay on the page.</h1>
        <p className="mt-3 max-w-prose text-fg-soft">
          Posted by verified recruiters. Open to everyone to read; InvOnly members apply in one tap, and new members can apply
          while their profile is reviewed.
        </p>
        <JobsBoard jobs={jobs} />
      </main>
      <SiteFooter />
    </>
  )
}
