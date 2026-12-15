import type { ProfileView, Unlock } from "@/types/recruiter"

/**
 * Sample recruiter activity on the signed-in member's profile ("me").
 * Dates are relative to `now`, so a preview always has recent activity.
 * Every company here appears in searches the sample member matches.
 */
export const ME = "me"

const DAY = 86_400_000

/** `days` ago, at a fixed time of day (IST), never in the future. */
function ago(now: Date, days: number, hour: number, minute = 0): string {
  const d = new Date(now.getTime() - days * DAY)
  d.setHours(hour, minute, 0, 0)
  return new Date(Math.min(d.getTime(), now.getTime() - 60_000)).toISOString()
}

export function sampleActivity(now: Date): { unlocks: Unlock[]; views: ProfileView[] } {
  const unlocks: Unlock[] = [
    { id: "u-3", candidateId: ME, recruiterId: "r-meera", companyId: "c-ledgerline", searchId: "s-ledgerline-backend", at: ago(now, 2, 10, 42), credits: 1 },
    { id: "u-2", candidateId: ME, recruiterId: "r-priya", companyId: "c-northstar", searchId: "s-northstar-search", at: ago(now, 7, 16, 5), credits: 1 },
    { id: "u-1", candidateId: ME, recruiterId: "r-arjun", companyId: "c-kestrel", searchId: "s-kestrel-platform", at: ago(now, 13, 11, 20), credits: 1 },
  ]
  const v = (n: number, companyId: string, days: number, hour: number, searchId?: string): ProfileView => ({
    id: `v-${n}`,
    candidateId: ME,
    companyId,
    at: ago(now, days, hour),
    searchId,
  })
  const views: ProfileView[] = [
    v(1, "c-ledgerline", 1, 12, "s-ledgerline-backend"),
    v(2, "c-northstar", 1, 9, "s-northstar-search"),
    v(3, "c-kestrel", 2, 18, "s-kestrel-platform"),
    v(4, "c-ledgerline", 2, 10, "s-ledgerline-backend"),
    v(5, "c-kestrel", 4, 14, "s-kestrel-platform"),
    v(6, "c-northstar", 6, 11, "s-northstar-search"),
    v(7, "c-northstar", 7, 15, "s-northstar-search"),
    v(8, "c-ledgerline", 9, 17, "s-ledgerline-backend"),
    v(9, "c-kestrel", 12, 10, "s-kestrel-platform"),
    v(10, "c-kestrel", 13, 11, "s-kestrel-platform"),
    v(11, "c-ledgerline", 19, 13, "s-ledgerline-backend"),
    v(12, "c-northstar", 24, 16, "s-northstar-search"),
    v(13, "c-ledgerline", 34, 9, "s-ledgerline-backend"),
    v(14, "c-kestrel", 41, 12, "s-kestrel-platform"),
  ]
  return { unlocks, views }
}
