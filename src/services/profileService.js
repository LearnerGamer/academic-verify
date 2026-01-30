import { supabase } from './supabaseClient.js'

export async function getPublicProfile(id) {
  const { data, error } = await supabase
    .from('public_profiles')
    .select('*')
    .eq('id', id)
    .single()
  if (error) throw error
  return data
}

export async function updateMyProfile(userId, patch) {
  const { data, error } = await supabase
    .from('profiles')
    .update(patch)
    .eq('id', userId)
    .select('*')
    .single()
  if (error) throw error
  return data
}

