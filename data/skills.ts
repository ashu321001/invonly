import type { JobFunction } from "@/types/profile"

export const skills = [
  // Engineering
  "Java", "Go", "Python", "TypeScript", "JavaScript", "Kotlin", "Swift", "Rust", "C++", "Node.js",
  "React", "React Native", "Next.js", "Android", "iOS", "Flutter", "Spring Boot", "Django",
  "PostgreSQL", "MySQL", "MongoDB", "Redis", "Kafka", "Elasticsearch", "gRPC", "GraphQL",
  "AWS", "GCP", "Azure", "Kubernetes", "Docker", "Terraform", "System design", "Distributed systems",
  "Microservices", "Observability", "Payments", "Security",
  // Data and ML
  "Machine learning", "Deep learning", "NLP", "LLMs", "Recommendation systems", "Search and ranking",
  "Spark", "Airflow", "dbt", "Snowflake", "BigQuery", "Data modelling", "MLOps", "PyTorch",
  // Product
  "Product strategy", "Roadmapping", "User research", "A/B testing", "Product analytics", "SQL",
  "Growth", "Monetisation", "Pricing", "B2B SaaS", "Marketplaces", "Fintech", "Lending", "UPI",
  "Consumer apps", "Platform products", "Go-to-market", "Stakeholder management",
  // Leadership
  "Hiring", "Mentoring", "Team building", "Engineering strategy", "Delivery management",
]

export const roleOptions: Record<JobFunction, string[]> = {
  product: [
    "Product Manager",
    "Senior Product Manager",
    "Group Product Manager",
    "Principal Product Manager",
    "Head of Product",
  ],
  engineering: [
    "Software Engineer II",
    "Senior Software Engineer",
    "Staff Engineer",
    "Tech Lead",
    "Principal Engineer",
  ],
  "data-ml": [
    "Data Engineer",
    "Senior Data Engineer",
    "Machine Learning Engineer",
    "Senior ML Engineer",
    "Applied Scientist",
  ],
  "eng-management": [
    "Engineering Manager",
    "Senior Engineering Manager",
    "Director of Engineering",
    "Head of Engineering",
  ],
}

export const allRoleOptions = Array.from(new Set(Object.values(roleOptions).flat()))
