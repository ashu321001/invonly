/**
 * Formatting for an Indian audience. Pay amounts in sample data are stored in
 * lakhs (1 L = ₹1,00,000; 100 L = ₹1 Cr) because that is how candidates and
 * recruiters in India talk about CTC.
 */

const trim = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1).replace(/\.0$/, ""))

/** 48 -> "₹48 L", 120 -> "₹1.2 Cr" */
export function formatLakhs(lakhs: number): string {
  if (lakhs >= 100) return `₹${trim(lakhs / 100)} Cr`
  return `₹${trim(lakhs)} L`
}

/** (48, 62) -> "₹48–62 L"; (85, 110) -> "₹85 L–1.1 Cr"; (120, 150) -> "₹1.2–1.5 Cr" */
export function formatPayRange(min: number, max: number): string {
  if (min >= 100) return `₹${trim(min / 100)}–${trim(max / 100)} Cr`
  if (max >= 100) return `₹${trim(min)} L–${trim(max / 100)} Cr`
  return `₹${trim(min)}–${trim(max)} L`
}

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
})

/** 4800000 -> "₹48,00,000" */
export function formatINR(rupees: number): string {
  return inr.format(rupees)
}

export const lakhsToRupees = (lakhs: number) => Math.round(lakhs * 100_000)

/** 0 -> "Immediately", 30 -> "30 days", 90 -> "90 days" */
export function formatNotice(days: number): string {
  if (days <= 0) return "Immediately"
  return `${days} days`
}

const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" })
const monthFmt = new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric" })

/** "16 Dec 2026" */
export const formatDate = (d: Date | string) => dateFmt.format(new Date(d))
/** "Dec 2026" */
export const formatMonth = (d: Date | string) => monthFmt.format(new Date(d))

/** 42 -> "0042" */
export const formatMemberNo = (n: number) => String(n).padStart(4, "0")

/** "today", "yesterday", "5 days ago", then a date. */
export function formatAgo(d: Date | string, now: Date): string {
  const days = Math.floor((startOfDay(now) - startOfDay(new Date(d))) / 86_400_000)
  if (days <= 0) return "today"
  if (days === 1) return "yesterday"
  if (days < 30) return `${days} days ago`
  return formatDate(d)
}

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
