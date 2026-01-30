import { createContext, useEffect, useMemo, useState } from 'react'
import { supabase } from '../services/supabaseClient.js'

const AuthContext = createContext(null)

async function fetchProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()

  if (error) throw error
  return data ?? null
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function init() {
      setLoading(true)
      const { data, error } = await supabase.auth.getSession()
      if (error) {
        // eslint-disable-next-line no-console
        console.error(error)
      }
      if (!cancelled) setSession(data?.session ?? null)
      setLoading(false)
    }

    init()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })

    return () => {
      cancelled = true
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    async function loadProfile() {
      const userId = session?.user?.id
      if (!userId) {
        setProfile(null)
        return
      }
      try {
        const p = await fetchProfile(userId)
        if (!cancelled) setProfile(p)
      } catch (e) {
        // eslint-disable-next-line no-console
        console.error(e)
        if (!cancelled) setProfile(null)
      }
    }
    loadProfile()
    return () => {
      cancelled = true
    }
  }, [session?.user?.id])

  const value = useMemo(() => {
    const user = session?.user ?? null
    const role = profile?.role ?? user?.user_metadata?.role ?? null

    return {
      loading,
      session,
      user,
      profile,
      role,
      async signUp({ email, password, role, fullName, university }) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              role,
              full_name: fullName ?? null,
              university: university ?? null,
            },
          },
        })
        if (error) throw error
        return data
      },
      async signIn({ email, password }) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        if (error) throw error
        return data
      },
      async signOut() {
        const { error } = await supabase.auth.signOut()
        if (error) throw error
      },
      async resetPassword(email) {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        })
        if (error) throw error
      },
      async updatePassword(password) {
        const { error } = await supabase.auth.updateUser({ password })
        if (error) throw error
      },
      async refreshProfile() {
        if (!user?.id) return null
        const p = await fetchProfile(user.id)
        setProfile(p)
        return p
      },
    }
  }, [loading, profile, session])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthContext

