import { supabase } from './supabaseClient.js'

export async function uploadToBucket({ bucket, path, file, upsert = false }) {
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(path, file, { upsert })
  if (error) throw error
  return data
}

export async function createSignedUrl({ bucket, path, expiresIn = 60 }) {
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, expiresIn)
  if (error) throw error
  return data.signedUrl
}

