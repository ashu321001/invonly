/** Locations candidates can pick, and recruiters can search. Free text is allowed too. */

export const REMOTE_INDIA = "Remote (India)"
export const REMOTE_ANYWHERE = "Remote (anywhere)"

export const indiaCities = [
  "Bengaluru", "Gurgaon", "Delhi", "Noida", "Mumbai", "Navi Mumbai", "Hyderabad", "Pune", "Chennai", "Kolkata",
  "Ahmedabad", "Kochi", "Thiruvananthapuram", "Jaipur", "Chandigarh", "Mohali", "Indore", "Coimbatore", "Mysuru",
  "Bhubaneswar", "Lucknow", "Nagpur", "Vadodara", "Visakhapatnam", "Goa",
]

export const abroadCities = [
  "Singapore", "Dubai", "Abu Dhabi", "Riyadh", "Doha", "London", "Dublin", "Berlin", "Munich", "Amsterdam",
  "Paris", "Zurich", "Stockholm", "Warsaw", "San Francisco Bay Area", "Seattle", "New York", "Austin", "Toronto",
  "Vancouver", "Sydney", "Melbourne", "Auckland", "Tokyo", "Hong Kong", "Kuala Lumpur", "Jakarta",
]

export const allLocations = [REMOTE_INDIA, REMOTE_ANYWHERE, ...indiaCities, ...abroadCities]

/** Shown as one-tap chips; everything else is a search away. */
export const popularLocations = [
  "Bengaluru", "Gurgaon", "Mumbai", "Hyderabad", "Pune", "Chennai", REMOTE_INDIA, "Singapore", "Dubai", "London", REMOTE_ANYWHERE,
]

export const MAX_LOCATIONS = 5

export const isRemote = (l: string) => /^remote\b/i.test(l.trim())
