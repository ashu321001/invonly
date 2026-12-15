import type { Education, Employment } from "@/types/profile"

/**
 * What our (simulated) CV reader "finds". Phase 1 has no backend, so every
 * upload returns this fictional profile.
 */
export const sampleCv: { employment: Employment; education: Partial<Education> } = {
  employment: {
    company: "Razorpay",
    title: "Senior Software Engineer",
    function: "engineering",
    startedOn: { month: 7, year: 2022 },
    totalYears: 6,
  },
  education: {
    degree: "B.Tech / B.E.",
    college: "NIT Tiruchirappalli",
    gradYear: 2019,
    skills: ["Go", "Java", "Kafka", "PostgreSQL", "Kubernetes", "System design", "Distributed systems", "Payments"],
  },
}
