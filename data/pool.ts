import { companies, describeEmployer } from "@/data/companies"
import { roleOptions } from "@/data/skills"
import type { CandidateRecord } from "@/types/candidate"
import type { CompanyStage, JobFunction, NoticeDays, Profile, SearchStatus } from "@/types/profile"

/**
 * The sample candidate pool recruiters search: about 40 fictional members
 * across product, engineering, data and engineering management, every
 * experience level, in India, abroad and remote. Built from a fixed seed, so
 * every preview shows the same people. Names are invented.
 */

const FIRST = [
  "Aarav", "Diya", "Rohan", "Sneha", "Kabir", "Ira", "Vivek", "Tanvi", "Nikhil", "Pooja", "Aditya", "Riya",
  "Siddharth", "Anjali", "Harsh", "Kavya", "Manish", "Shreya", "Yash", "Neha", "Arjun", "Divya", "Rahul", "Aisha",
  "Varun", "Meera", "Karthik", "Lavanya", "Pranav", "Zoya", "Abhishek", "Nandini", "Gaurav", "Ishani", "Rehan",
  "Sanya", "Tushar", "Bhavna", "Omkar", "Farah",
]
const LAST = [
  "Sharma", "Iyer", "Reddy", "Nair", "Gupta", "Kulkarni", "Das", "Menon", "Singh", "Rao", "Banerjee", "Pillai",
  "Joshi", "Mehta", "Chopra", "Khan", "Verma", "Patel", "Bose", "Hegde",
]
const COLLEGES = [
  "IIT Bombay", "IIT Delhi", "IIT Madras", "IIT Kharagpur", "BITS Pilani", "NIT Tiruchirappalli", "IIIT Hyderabad",
  "NIT Surathkal", "Delhi Technological University", "VIT Vellore", "IIM Bangalore", "IIM Ahmedabad", "Anna University",
  "College of Engineering Pune", "Jadavpur University",
]
const PLACES = [
  ["Bengaluru"], ["Bengaluru", "Remote (India)"], ["Gurgaon", "Delhi"], ["Mumbai"], ["Hyderabad", "Bengaluru"],
  ["Pune", "Mumbai"], ["Chennai"], ["Remote (anywhere)"], ["Singapore", "Bengaluru"], ["Dubai", "Mumbai"],
  ["London", "Remote (anywhere)"], ["Bengaluru", "Hyderabad", "Pune"], ["Noida", "Gurgaon"], ["Kochi", "Remote (India)"],
  ["Berlin", "Amsterdam"], ["Toronto", "Remote (anywhere)"],
]
const SKILLS: Partial<Record<JobFunction, string[]>> = {
  engineering: [
    "Java", "Go", "Python", "TypeScript", "Kotlin", "React", "Node.js", "Spring Boot", "PostgreSQL", "Kafka",
    "Kubernetes", "AWS", "System design", "Distributed systems", "Microservices", "Payments", "Android", "iOS",
  ],
  "data-ml": [
    "Python", "Machine learning", "Deep learning", "NLP", "LLMs", "Recommendation systems", "Search and ranking",
    "Spark", "Airflow", "dbt", "Snowflake", "PyTorch", "MLOps", "SQL",
  ],
  product: [
    "Product strategy", "Roadmapping", "User research", "A/B testing", "Product analytics", "SQL", "Growth",
    "Monetisation", "B2B SaaS", "Marketplaces", "Fintech", "UPI", "Consumer apps", "Platform products",
  ],
  "eng-management": [
    "Hiring", "Mentoring", "Team building", "Engineering strategy", "Delivery management", "System design",
    "Distributed systems", "Java", "Go", "AWS", "Kubernetes",
  ],
}
const STAGE_SETS: CompanyStage[][] = [
  ["growth", "late"], ["early", "growth"], ["late", "listed", "gcc"], ["gcc", "listed"], ["growth", "late", "gcc"],
  ["early"], ["growth"],
]
const NOTICES: NoticeDays[] = [0, 15, 30, 60, 90, 60, 30, 90]
const STATUSES: SearchStatus[] = ["active", "open", "open", "exploring", "active"]

/** Small deterministic random generator (mulberry32). */
function rng(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const FUNCTIONS: JobFunction[] = ["engineering", "engineering", "engineering", "product", "product", "data-ml", "eng-management"]

/** Title for a function and years of experience. */
function titleFor(fn: JobFunction, years: number): string {
  const r = roleOptions[fn]
  if (fn === "eng-management") return years >= 14 ? r[3] : years >= 11 ? r[2] : years >= 8 ? r[1] : r[0]
  if (fn === "product") return years >= 12 ? r[4] : years >= 9 ? r[2] : years >= 5 ? r[1] : r[0]
  if (fn === "data-ml") return years >= 7 ? r[3] : years >= 4 ? r[1] : years >= 2 ? r[2] : r[0]
  return years >= 10 ? r[4] : years >= 7 ? r[2] : years >= 3 ? r[1] : r[0]
}

/** Rough expected fixed pay in lakhs for years of experience. */
const expectedFor = (years: number, fn: JobFunction) =>
  Math.round((8 + years * 7.5 + (fn === "eng-management" ? 20 : fn === "product" ? 6 : 0)) / 2) * 2

function build(i: number, today: number): CandidateRecord {
  const r = rng(1000 + i * 7919)
  const pick = <T,>(xs: T[]) => xs[Math.floor(r() * xs.length)]
  const fn = FUNCTIONS[i % FUNCTIONS.length]
  // Spread experience from under a year to about 20
  const years = Math.min(22, Math.max(0, Math.round((i % 10) * 2 + r() * 3 - 1 + (fn === "eng-management" ? 6 : 0))))
  const first = FIRST[i % FIRST.length]
  const last = LAST[(i * 3 + 7) % LAST.length]
  const name = `${first} ${last}`
  const employer = pick(companies)
  const title = titleFor(fn, years)
  const skills = [...(SKILLS[fn] ?? [])].sort(() => r() - 0.5).slice(0, 5 + Math.floor(r() * 4))
  const expected = expectedFor(years, fn)
  const minimum = Math.round(expected * 0.88)
  const roleChoices = roleOptions[fn]
  const at = roleChoices.indexOf(title)
  const roles = [title, roleChoices[Math.min(roleChoices.length - 1, at + 1)]].filter((x, k, xs) => xs.indexOf(x) === k)
  const notice = pick(NOTICES)
  const daysAgo = Math.floor(r() * 26)
  const updated = new Date(today - daysAgo * 86_400_000).toISOString()
  const hasProof = r() > 0.35
  const domain = `${employer.toLowerCase().replace(/[^a-z]/g, "")}.com`

  const profile: Profile = {
    cv: { name: `${first}_${last}_CV.pdf`, size: 150_000 + Math.floor(r() * 90_000), uploadedAt: updated },
    employment: { company: employer, title, function: fn, totalYears: years },
    pay: {
      fixed: Math.round(expected * 0.8),
      variable: Math.round(expected * 0.08),
      hasEsops: r() > 0.5 ? "yes" : "no",
      noticeDays: notice,
      servingNotice: r() > 0.85,
    },
    preferences: {
      status: pick(STATUSES),
      roles,
      cities: pick(PLACES),
      stages: pick(STAGE_SETS),
      openToRelocate: r() > 0.6,
    },
    expectations: { expected, minimum, reasons: [], note: "", offerInHand: r() > 0.85 ? "yes" : "no" },
    education: {
      degree: fn === "product" && r() > 0.5 ? "MBA" : "B.Tech",
      college: pick(COLLEGES),
      gradYear: 2026 - years - 1,
      skills,
      proof: hasProof ? [{ kind: fn === "product" ? "Case study" : "GitHub", url: `https://example.com/${first.toLowerCase()}` }] : [],
    },
    privacy: { blocked: [employer], showPayBand: r() > 0.4, consentReview: true, consentShare: true },
  }

  return {
    id: `cand-${String(i + 1).padStart(3, "0")}`,
    name,
    contact: {
      email: `${first.toLowerCase()}.${last.toLowerCase()}@example.com`,
      phone: `+91 9${String(800000000 + Math.floor(r() * 99999999)).slice(0, 9)}`,
    },
    memberNo: 200 + i,
    status: "accepted",
    profile,
    verification: { kind: "work", domain, verifiedAt: updated },
    searchable: r() > 0.06,
    preferencesUpdatedAt: updated,
    joinedAt: updated,
  }
}

let cache: { day: number; pool: CandidateRecord[] } | null = null

/** The pool as of `now`: activity dates are relative, so previews always look current. */
export function samplePool(now: Date): CandidateRecord[] {
  const day = Math.floor(now.getTime() / 86_400_000) * 86_400_000
  if (cache?.day !== day) cache = { day, pool: Array.from({ length: 40 }, (_, i) => build(i, day)) }
  return cache.pool
}

export const employerNoteFor = (c: CandidateRecord) => describeEmployer(c.profile.employment.company)
