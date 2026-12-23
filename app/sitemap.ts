import type { MetadataRoute } from "next"
import { listLiveJobs } from "@/lib/server/jobs"
import { PUBLIC_PAGES, SITE_URL } from "@/lib/site"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const jobs = await listLiveJobs()
  return [
    ...PUBLIC_PAGES.map((p) => ({
      url: `${SITE_URL}${p.path === "/" ? "" : p.path}`,
      changeFrequency: p.changeFrequency,
      priority: p.priority,
    })),
    ...jobs.map((j) => ({ url: `${SITE_URL}/jobs/${j.slug}`, lastModified: j.updatedAt, changeFrequency: "daily" as const, priority: 0.7 })),
  ]
}
