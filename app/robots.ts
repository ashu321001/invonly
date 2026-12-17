import type { MetadataRoute } from "next"
import { SITE_URL } from "@/lib/site"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Signed-in areas and machinery: nothing useful for search, and private
      disallow: [
        "/admin",
        "/api/",
        "/r/",
        "/onboarding",
        "/verify",
        "/review",
        "/decision",
        "/home",
        "/card",
        "/cv-report",
        "/invite",
        "/profile",
        "/settings",
        "/unlocks",
        "/unsubscribe",
        "/design",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
