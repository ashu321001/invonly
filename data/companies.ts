/** Companies for search and blocking. A sample list for Phase 1. */
export const companies = [
  "Amazon", "Atlassian", "Blinkit", "BrowserStack", "Cars24", "Chargebee", "CRED", "Dream11",
  "Delhivery", "Flipkart", "Freshworks", "Google", "Groww", "InMobi", "Info Edge", "Juspay",
  "Jupiter", "Lenskart", "MakeMyTrip", "Meesho", "Microsoft", "Myntra", "Navi", "Nykaa",
  "Ola", "Paytm", "PhonePe", "PolicyBazaar", "Postman", "Rapido", "Razorpay", "ShareChat",
  "Slice", "Swiggy", "Uber", "Unacademy", "upGrad", "Urban Company", "Zepto", "Zerodha",
  "Zoho", "Zomato",
]

/** Companies commonly blocked together with a given employer. */
export const relatedCompanies: Record<string, string[]> = {
  Zomato: ["Blinkit"],
  Blinkit: ["Zomato"],
  Flipkart: ["Myntra", "PhonePe"],
  Myntra: ["Flipkart"],
  PhonePe: ["Flipkart"],
  Paytm: [],
}
