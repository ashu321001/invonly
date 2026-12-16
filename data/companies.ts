/** Companies for search and blocking. A sample list for Phase 1. */
export const companies = [
  "Amazon", "Atlassian", "Blinkit", "BrowserStack", "Cars24", "Chargebee", "CRED", "Dream11",
  "Delhivery", "Flipkart", "Freshworks", "Google", "Groww", "InMobi", "Info Edge", "Juspay",
  "Jupiter", "Lenskart", "MakeMyTrip", "Meesho", "Microsoft", "Myntra", "Navi", "Nykaa",
  "Ola", "Paytm", "PhonePe", "PolicyBazaar", "Postman", "Rapido", "Razorpay", "ShareChat",
  "Slice", "Swiggy", "Uber", "Unacademy", "upGrad", "Urban Company", "Zepto", "Zerodha",
  "Zoho", "Zomato",
]

/**
 * A short note on a candidate's current employer for their recruiter card:
 * sector and stage, shown next to the name.
 */
const employerDescriptors: Record<string, string> = {
  Amazon: "Big tech · India centre",
  Atlassian: "SaaS · India centre",
  CRED: "Fintech · Late stage",
  Flipkart: "Commerce · Late stage",
  Freshworks: "SaaS · Listed",
  Google: "Big tech · India centre",
  Groww: "Fintech · Late stage",
  Meesho: "Commerce · Late stage",
  Microsoft: "Big tech · India centre",
  Myntra: "Commerce · Late stage",
  PhonePe: "Fintech · Late stage",
  Postman: "Developer tools · Late stage",
  Razorpay: "Fintech · Late stage",
  Swiggy: "Consumer · Listed",
  Zepto: "Quick commerce · Late stage",
  Zerodha: "Fintech · Profitable",
  Zomato: "Consumer · Listed",
}

export function describeEmployer(name: string): string | undefined {
  const key = Object.keys(employerDescriptors).find((k) => k.toLowerCase() === name.trim().toLowerCase())
  return key ? employerDescriptors[key] : undefined
}

/** Companies commonly blocked together with a given employer. */
export const relatedCompanies: Record<string, string[]> = {
  Zomato: ["Blinkit"],
  Blinkit: ["Zomato"],
  Flipkart: ["Myntra", "PhonePe"],
  Myntra: ["Flipkart"],
  PhonePe: ["Flipkart"],
  Paytm: [],
}
