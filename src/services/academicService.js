import { supabase } from './supabaseClient.js'

export async function getMyAcademicRecord(studentId) {
  const { data, error } = await supabase
    .from('academic_records')
    .select('*')
    .eq('student_id', studentId)
    .maybeSingle()
  if (error) throw error
  return data ?? null
}

export async function upsertMyAcademicRecord({ studentId, semesters, cgpa }) {
  const { data, error } = await supabase
    .from('academic_records')
    .upsert(
      {
        student_id: studentId,
        semesters,
        cgpa,
      },
      { onConflict: 'student_id' }
    )
    .select('*')
    .single()
  if (error) throw error
  return data
}

