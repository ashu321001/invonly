/** The public address search engines and link previews should use. */
export const SITE_URL = (process.env.SITE_URL || "https://invonly.in").replace(/\/$/, "")

export const SITE_NAME = "InvOnly"

export const SITE_DESCRIPTION =
  "Apply in 2 minutes. Top performers get found by verified recruiters from top companies, with no spam calls. Free for candidates."

/** Pages that are public and worth listing for search engines. */
export const PUBLIC_PAGES: { path: string; priority: number; changeFrequency: "weekly" | "monthly" | "yearly" }[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/join", priority: 0.9, changeFrequency: "monthly" },
  { path: "/jobs", priority: 0.9, changeFrequency: "weekly" },
  { path: "/hire", priority: 0.8, changeFrequency: "monthly" },
  { path: "/privacy", priority: 0.3, changeFrequency: "yearly" },
  { path: "/terms", priority: 0.3, changeFrequency: "yearly" },
]
