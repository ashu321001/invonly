import "server-only"
import { createClient, type SupabaseClient } from "@supabase/supabase-js"

let client: SupabaseClient | null | undefined

/**
 * Server-only Supabase client using the secret key. Returns null when the
 * environment isn't configured (local dev, tests), so lead capture quietly
 * does nothing instead of breaking the app.
 */
export function getSupabase(): SupabaseClient | null {
  if (client !== undefined) return client
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SECRET_KEY
  client = url && key ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null
  return client
}
