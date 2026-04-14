import { createClient } from '@supabase/supabase-js'

let client: ReturnType<typeof createClient> | null = null

export function getSupabaseClient() {
  if (client) {
    return client
  }

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Supabase environment variables are not configured.')
  }

  client = createClient(supabaseUrl, supabaseAnonKey)
  return client
}

export function getSupabaseClientOrNull() {
  try {
    return getSupabaseClient()
  } catch {
    return null
  }
}
