import type { Company, Recruiter, RecruiterSearch } from "@/types/recruiter"

/**
 * Fictional hiring companies and recruiters for Phase 1 sample data.
 * (Real names are used only in pick-lists, never as actors.)
 */
export const hiringCompanies: Company[] = [
  { id: "c-ledgerline", name: "Ledgerline", domain: "ledgerline.in", sector: "Fintech", stage: "growth", stageLabel: "Series C", size: "450 people" },
  { id: "c-kestrel", name: "Kestrel Commerce", domain: "kestrelcommerce.in", sector: "Commerce", stage: "late", stageLabel: "Series E", size: "1,400 people" },
  { id: "c-northstar", name: "Northstar Cloud", domain: "northstarcloud.com", sector: "SaaS", stage: "gcc", stageLabel: "Global India centre", size: "900 in India" },
  { id: "c-quill", name: "Quill Labs", domain: "quill-labs.io", sector: "Developer tools", stage: "early", stageLabel: "Series A", size: "60 people" },
  { id: "c-tamarind", name: "Tamarind Health", domain: "tamarindhealth.in", sector: "Healthtech", stage: "growth", stageLabel: "Series B", size: "220 people" },
  { id: "c-monsoon", name: "Monsoon Mobility", domain: "monsoonmobility.in", sector: "Mobility", stage: "late", stageLabel: "Pre-IPO", size: "2,000 people" },
  { id: "c-banyan", name: "Banyan Insurance", domain: "banyaninsure.in", sector: "Insurtech", stage: "listed", stageLabel: "Listed", size: "3,500 people" },
]

export const companyById = (id: string) => hiringCompanies.find((c) => c.id === id)

const verified = (at: string) => ({ status: "verified" as const, method: "work-email" as const, verifiedAt: at })

export const recruiters: Recruiter[] = [
  { id: "r-meera", name: "Meera Nair", title: "Talent Partner", companyId: "c-ledgerline", verification: verified("2026-09-12") },
  { id: "r-arjun", name: "Arjun Khanna", title: "Head of Talent", companyId: "c-kestrel", verification: verified("2026-08-30") },
  { id: "r-priya", name: "Priya Sethi", title: "Engineering Recruiter", companyId: "c-northstar", verification: verified("2026-10-04") },
  { id: "r-vikram", name: "Vikram Joshi", title: "Co-founder and CTO", companyId: "c-quill", verification: verified("2026-11-02") },
  { id: "r-sana", name: "Sana Qureshi", title: "Recruiting Lead", companyId: "c-tamarind", verification: verified("2026-10-21") },
  { id: "r-neha", name: "Neha Kapoor", title: "Senior Recruiter", companyId: "c-monsoon", verification: verified("2026-07-15") },
  { id: "r-rahul", name: "Rahul Menon", title: "Talent Acquisition", companyId: "c-banyan", verification: verified("2026-09-01") },
]

export const recruiterById = (id: string) => recruiters.find((r) => r.id === id)

/** Example searches, used for "the kinds of searches you'd appear in". */
export const sampleSearches: RecruiterSearch[] = [
  {
    id: "s-ledgerline-backend",
    recruiterId: "r-meera",
    companyId: "c-ledgerline",
    label: "Senior Backend Engineer, Payments",
    functions: ["engineering"],
    roleTitles: ["Senior Software Engineer", "Staff Engineer"],
    cities: ["Bengaluru"],
    budget: { min: 45, max: 65 },
    maxNoticeDays: 60,
    experience: { min: 4, max: 8 },
    skills: ["Go", "Java", "Kafka", "Payments"],
  },
  {
    id: "s-kestrel-platform",
    recruiterId: "r-arjun",
    companyId: "c-kestrel",
    label: "Staff Engineer, Platform",
    functions: ["engineering"],
    roleTitles: ["Staff Engineer", "Principal Engineer"],
    cities: ["Bengaluru"],
    budget: { min: 70, max: 90 },
    maxNoticeDays: 90,
    experience: { min: 5, max: 12 },
    skills: ["Kubernetes", "Distributed systems"],
  },
  {
    id: "s-northstar-search",
    recruiterId: "r-priya",
    companyId: "c-northstar",
    label: "Senior Software Engineer, Search",
    functions: ["engineering", "data-ml"],
    roleTitles: ["Senior Software Engineer", "Senior ML Engineer"],
    cities: ["Bengaluru", "Hyderabad"],
    budget: { min: 40, max: 58 },
    maxNoticeDays: 90,
    experience: { min: 4, max: 7 },
    skills: ["Elasticsearch", "Java", "Search and ranking"],
  },
  {
    id: "s-northstar-sg",
    recruiterId: "r-priya",
    companyId: "c-northstar",
    label: "Staff Engineer, Singapore",
    functions: ["engineering"],
    roleTitles: ["Staff Engineer", "Senior Software Engineer"],
    cities: ["Singapore", "Remote (anywhere)"],
    budget: { min: 80, max: 120 },
    maxNoticeDays: 90,
    experience: { min: 5, max: 15 },
    skills: ["Go", "Distributed systems", "Kubernetes"],
  },
  {
    id: "s-quill-founding",
    recruiterId: "r-vikram",
    companyId: "c-quill",
    label: "Founding Engineer",
    functions: ["engineering"],
    roleTitles: ["Senior Software Engineer", "Tech Lead"],
    cities: ["Bengaluru", "Remote (India)"],
    budget: { min: 30, max: 42 },
    maxNoticeDays: 30,
    experience: { min: 3, max: 8 },
    skills: ["Go", "TypeScript"],
  },
  {
    id: "s-tamarind-pm",
    recruiterId: "r-sana",
    companyId: "c-tamarind",
    label: "Product Manager, Care",
    functions: ["product"],
    roleTitles: ["Product Manager", "Senior Product Manager"],
    cities: ["Gurgaon"],
    budget: { min: 30, max: 42 },
    maxNoticeDays: 60,
    experience: { min: 3, max: 6 },
    skills: ["User research", "Product analytics"],
  },
  {
    id: "s-monsoon-em",
    recruiterId: "r-neha",
    companyId: "c-monsoon",
    label: "Engineering Manager, Mobile",
    functions: ["eng-management"],
    roleTitles: ["Engineering Manager"],
    cities: ["Bengaluru"],
    budget: { min: 75, max: 100 },
    maxNoticeDays: 90,
    experience: { min: 6, max: 10 },
    skills: ["Hiring", "Android", "iOS"],
  },
]
