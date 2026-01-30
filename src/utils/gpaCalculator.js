const GRADE_POINTS = {
  O: 10,
  'A+': 9,
  A: 8,
  'B+': 7,
  B: 6,
  C: 5,
  P: 4,
  F: 0,
}

export const GRADE_OPTIONS = Object.keys(GRADE_POINTS)

export function gradeToPoints(grade) {
  const key = String(grade ?? '').trim().toUpperCase()
  return GRADE_POINTS[key]
}

export function calculateGPA(courses) {
  const rows = Array.isArray(courses) ? courses : []
  let totalCredits = 0
  let totalPoints = 0

  for (const c of rows) {
    const credits = Number(c.credits ?? 0)
    const points = gradeToPoints(c.grade)
    if (!Number.isFinite(credits) || credits <= 0) continue
    if (typeof points !== 'number') continue
    totalCredits += credits
    totalPoints += credits * points
  }

  if (totalCredits === 0) return null
  return Number((totalPoints / totalCredits).toFixed(2))
}

export function calculateCGPA(semesters) {
  const sems = Array.isArray(semesters) ? semesters : []
  const allCourses = sems.flatMap((s) => s?.courses ?? [])
  return calculateGPA(allCourses)
}

