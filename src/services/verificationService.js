import { supabase } from './supabaseClient.js'

export async function listAuditLog({ limit = 50 } = {}) {
  const { data, error } = await supabase
    .from('verification_audit')
    .select(
      'id, action, notes, created_at, certificate_id, student:profiles!verification_audit_student_id_fkey(id, full_name, university), admin:profiles!verification_audit_admin_id_fkey(id, full_name)'
    )
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data ?? []
}

