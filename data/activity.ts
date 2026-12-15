import type { ProfileView, Unlock } from "@/types/recruiter"

/**
 * Sample recruiter activity on the signed-in member's profile ("me").
 * Dates are fixed so the prototype renders the same every time.
 */
export const ME = "me"

export const sampleUnlocks: Unlock[] = [
  { id: "u-4", candidateId: ME, recruiterId: "r-meera", companyId: "c-ledgerline", searchId: "s-ledgerline-backend", at: "2026-12-14T10:42:00+05:30", credits: 1 },
  { id: "u-3", candidateId: ME, recruiterId: "r-priya", companyId: "c-northstar", searchId: "s-northstar-search", at: "2026-12-09T16:05:00+05:30", credits: 1 },
  { id: "u-2", candidateId: ME, recruiterId: "r-vikram", companyId: "c-quill", searchId: "s-quill-founding", at: "2026-12-03T11:20:00+05:30", credits: 1 },
  { id: "u-1", candidateId: ME, recruiterId: "r-rahul", companyId: "c-banyan", at: "2026-11-21T09:15:00+05:30", credits: 1 },
]

const view = (n: number, companyId: string, at: string, searchId?: string): ProfileView => ({
  id: `v-${n}`,
  candidateId: ME,
  companyId,
  at,
  searchId,
})

export const sampleViews: ProfileView[] = [
  view(1, "c-ledgerline", "2026-12-15T12:10:00+05:30", "s-ledgerline-backend"),
  view(2, "c-northstar", "2026-12-15T09:30:00+05:30", "s-northstar-search"),
  view(3, "c-kestrel", "2026-12-14T18:02:00+05:30"),
  view(4, "c-ledgerline", "2026-12-14T10:30:00+05:30", "s-ledgerline-backend"),
  view(5, "c-quill", "2026-12-12T14:45:00+05:30", "s-quill-founding"),
  view(6, "c-monsoon", "2026-12-11T11:00:00+05:30"),
  view(7, "c-northstar", "2026-12-09T15:50:00+05:30", "s-northstar-search"),
  view(8, "c-tamarind", "2026-12-08T17:25:00+05:30"),
  view(9, "c-kestrel", "2026-12-06T10:05:00+05:30"),
  view(10, "c-quill", "2026-12-03T11:02:00+05:30", "s-quill-founding"),
  view(11, "c-banyan", "2026-12-02T13:40:00+05:30"),
  view(12, "c-ledgerline", "2026-12-01T16:15:00+05:30"),
  view(13, "c-banyan", "2026-11-21T09:05:00+05:30"),
  view(14, "c-northstar", "2026-11-18T12:30:00+05:30"),
  view(15, "c-kestrel", "2026-11-12T15:10:00+05:30"),
  view(16, "c-monsoon", "2026-11-04T10:20:00+05:30"),
]
