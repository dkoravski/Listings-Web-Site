import { getSupabaseClient } from './supabase'

export async function signIn(email: string, password: string) {
  const supabase = getSupabaseClient() as any
  const result = await supabase.auth.signInWithPassword({ email, password })

  if (result.error) {
    throw result.error
  }

  return result.data.user
}

export async function signUp(params: {
  name: string
  email: string
  phoneNumber: string
  password: string
}) {
  const supabase = getSupabaseClient() as any
  let userId: string | null = null

  const signUpResult = await supabase.auth.signUp({
    email: params.email,
    password: params.password,
  })

  if (signUpResult.error) {
    throw signUpResult.error
  }

  userId = signUpResult.data.user?.id ?? null

  if (!signUpResult.data.session) {
    const signInResult = await supabase.auth.signInWithPassword({
      email: params.email,
      password: params.password,
    })

    if (signInResult.error) {
      throw signInResult.error
    }

    userId = signInResult.data.user?.id ?? userId
  }

  if (!userId) {
    throw new Error('Регистрацията е неуспешна. Профилът не беше създаден.')
  }

  const profileResult = await supabase.from('user_profiles').upsert(
    {
      id: userId,
      name: params.name,
      email: params.email,
      phone_number: params.phoneNumber,
    },
    { onConflict: 'id' },
  )

  if (profileResult.error) {
    throw profileResult.error
  }

  return signUpResult.data.user
}
