import { supabase } from './supabaseClient.js'
import { CERT_STATUS } from '../utils/constants.js'

export async function listMyCertificates(studentId) {
  const { data, error } = await supabase
    .from('certificates')
    .select('*')
    .eq('student_id', studentId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function createCertificate({
  studentId,
  title,
  university,
  fileBucket = 'certificates',
  filePath,
  fileHash,
}) {
  const { data, error } = await supabase
    .from('certificates')
    .insert({
      student_id: studentId,
      title: title ?? null,
      university: university ?? null,
      file_bucket: fileBucket,
      file_path: filePath,
      file_hash: fileHash,
      status: CERT_STATUS.PENDING,
    })
    .select('*')
    .single()
  if (error) throw error
  return data
}

export async function listPendingCertificates() {
  const { data, error } = await supabase
    .from('certificates')
    .select(
      'id, title, university, file_bucket, file_path, file_hash, status, locked, created_at, student:profiles!certificates_student_id_fkey(id, full_name, university, cgpa)'
    )
    .eq('status', CERT_STATUS.PENDING)
    .order('created_at', { ascending: true })
  if (error) throw error
  return data ?? []
}

export async function adminSetCertificateStatus({
  certificateId,
  status,
  adminId,
  notes,
}) {
  const { data, error } = await supabase
    .from('certificates')
    .update({
      status,
      admin_id: adminId,
      admin_notes: notes ?? null,
    })
    .eq('id', certificateId)
    .select('*')
    .single()
  if (error) throw error
  return data
}

export async function studentHasVerifiedCertificate(studentId) {
  const { data, error } = await supabase
    .from('certificates')
    .select('id')
    .eq('student_id', studentId)
    .eq('status', CERT_STATUS.VERIFIED)
    .limit(1)
  if (error) throw error
  return (data?.length ?? 0) > 0
}

