import type { NextConfig } from "next";

/** Browser security headers for every page */
const securityHeaders = [
  // Nobody may show InvOnly inside a frame (clickjacking)
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), browsing-topics=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
]

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    // The join flow is one page now; old links (and their ?code=) still work
    return [
      { source: "/join/eligibility", destination: "/join", permanent: false },
      { source: "/join/sign-up", destination: "/join", permanent: false },
    ]
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }]
  },
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // CV uploads go through a server function; Vercel caps request bodies at about 4.5 MB
    serverActions: { bodySizeLimit: "4.5mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
