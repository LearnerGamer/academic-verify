import { supabase } from './supabaseClient.js'

export async function searchPublicProfiles({ university, minCgpa, verifiedOnly }) {
  let q = supabase
    .from('public_profiles')
    .select('id, full_name, university, cgpa, has_verified_credentials')
    .order('cgpa', { ascending: false, nullsFirst: false })

  if (university) q = q.ilike('university', `%${university}%`)
  if (typeof minCgpa === 'number' && Number.isFinite(minCgpa)) q = q.gte('cgpa', minCgpa)
  if (verifiedOnly) q = q.eq('has_verified_credentials', true)

  const { data, error } = await q
  if (error) throw error
  return data ?? []
}

export async function getEmployerProfile(id) {
  const { data, error } = await supabase
    .from('employer_profiles')
    .select('*')
    .eq('id', id)
    .single()
  if (error) throw error
  return data
}

