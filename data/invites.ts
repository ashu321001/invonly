import type { Invite } from "@/types"

/** Demo invite codes. IO-48KZ works; IO-7K2M has already been used. */
export const invites: Invite[] = [
  {
    code: "IO-48KZ",
    status: "valid",
    inviter: { name: "Karan Mehta", role: "Staff Engineer", memberSince: "2026-10-01" },
  },
  {
    code: "IO-3PQA",
    status: "valid",
    inviter: { name: "Sneha Iyer", role: "Group Product Manager", memberSince: "2026-09-01" },
  },
  {
    code: "IO-7K2M",
    status: "used",
    inviter: { name: "Rohit Bansal", role: "Engineering Manager", memberSince: "2026-08-01" },
  },
]

export const DEMO_INVITE_CODE = "IO-48KZ"

export function findInvite(code: string): Invite | undefined {
  return invites.find((i) => i.code === normaliseInviteCode(code))
}

/**
 * The four characters after "IO-". Accepts a pasted full code too:
 * "io-48kz", "IO 48KZ", "48kz" -> "48KZ"
 */
export function inviteCodeBody(raw: string): string {
  const chars = raw.toUpperCase().replace(/[^A-Z0-9]/g, "")
  const body = chars.length > 4 && chars.startsWith("IO") ? chars.slice(2) : chars
  return body.slice(0, 4)
}

/** "io48kz", "IO 48KZ", "48kz" -> "IO-48KZ" */
export function normaliseInviteCode(raw: string): string {
  const body = inviteCodeBody(raw)
  return body ? `IO-${body}` : ""
}
