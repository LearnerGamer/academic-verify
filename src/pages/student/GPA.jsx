import { useEffect, useMemo, useState } from 'react'
import Card from '../../components/common/Card.jsx'
import Button from '../../components/common/Button.jsx'
import Input from '../../components/common/Input.jsx'
import Alert from '../../components/common/Alert.jsx'
import Loader from '../../components/common/Loader.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import {
  calculateCGPA,
  calculateGPA,
  GRADE_OPTIONS,
} from '../../utils/gpaCalculator.js'
import {
  getMyAcademicRecord,
  upsertMyAcademicRecord,
} from '../../services/academicService.js'
import { updateMyProfile } from '../../services/profileService.js'

function emptyCourse() {
  return { name: '', credits: 3, grade: 'A' }
}

function emptySemester(i) {
  return { name: `Semester ${i + 1}`, courses: [emptyCourse()] }
}

export default function StudentGPA() {
  const { user, refreshProfile } = useAuth()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [semesters, setSemesters] = useState([emptySemester(0)])

  useEffect(() => {
    let cancelled = false
    async function load() {
      if (!user?.id) return
      setLoading(true)
      setErrorMsg('')
      try {
        const rec = await getMyAcademicRecord(user.id)
        if (!cancelled && rec?.semesters?.length) setSemesters(rec.semesters)
      } catch (e) {
        if (!cancelled) setErrorMsg(e?.message ?? 'Failed to load record')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [user?.id])

  const cgpa = useMemo(() => calculateCGPA(semesters), [semesters])

  async function onSave() {
    if (!user?.id) return
    setSaving(true)
    setErrorMsg('')
    setSuccessMsg('')
    try {
      await upsertMyAcademicRecord({ studentId: user.id, semesters, cgpa })
      if (typeof cgpa === 'number') await updateMyProfile(user.id, { cgpa })
      await refreshProfile()
      setSuccessMsg('Saved successfully.')
    } catch (e) {
      setErrorMsg(e?.message ?? 'Save failed (you may be locked after verification).')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Loader label="Loading GPA record…" />

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            GPA / CGPA
          </div>
          <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Enter semester-wise subjects with credits + grades to compute CGPA.
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            onClick={() => setSemesters((s) => [...s, emptySemester(s.length)])}
          >
            Add semester
          </Button>
          <Button onClick={onSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save'}
          </Button>
        </div>
      </div>

      {errorMsg ? (
        <Alert tone="danger" title="Could not save/load">
          {errorMsg}
        </Alert>
      ) : null}
      {successMsg ? (
        <Alert tone="success" title="Done">
          {successMsg}
        </Alert>
      ) : null}

      <div className="grid gap-4">
        {semesters.map((sem, semIdx) => {
          const gpa = calculateGPA(sem.courses)
          return (
            <Card key={semIdx} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <Input
                    label="Semester name"
                    value={sem.name}
                    onChange={(e) => {
                      const v = e.target.value
                      setSemesters((prev) =>
                        prev.map((p, i) => (i === semIdx ? { ...p, name: v } : p))
                      )
                    }}
                  />
                </div>
                <div className="text-sm text-slate-600 dark:text-slate-300">
                  GPA:{' '}
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {gpa ?? '—'}
                  </span>
                </div>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-left text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <tr>
                      <th className="py-2 pr-3">Subject</th>
                      <th className="py-2 pr-3">Credits</th>
                      <th className="py-2 pr-3">Grade</th>
                      <th className="py-2 pr-3" />
                    </tr>
                  </thead>
                  <tbody className="align-top">
                    {sem.courses.map((c, cIdx) => (
                      <tr key={cIdx} className="border-t border-slate-200 dark:border-slate-800">
                        <td className="py-2 pr-3">
                          <input
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-800 dark:bg-slate-950"
                            value={c.name}
                            onChange={(e) => {
                              const v = e.target.value
                              setSemesters((prev) =>
                                prev.map((p, i) =>
                                  i === semIdx
                                    ? {
                                        ...p,
                                        courses: p.courses.map((cc, j) =>
                                          j === cIdx ? { ...cc, name: v } : cc
                                        ),
                                      }
                                    : p
                                )
                              )
                            }}
                            placeholder="e.g. Data Structures"
                          />
                        </td>
                        <td className="py-2 pr-3">
                          <input
                            className="w-28 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-800 dark:bg-slate-950"
                            type="number"
                            min="1"
                            value={c.credits}
                            onChange={(e) => {
                              const v = Number(e.target.value)
                              setSemesters((prev) =>
                                prev.map((p, i) =>
                                  i === semIdx
                                    ? {
                                        ...p,
                                        courses: p.courses.map((cc, j) =>
                                          j === cIdx ? { ...cc, credits: v } : cc
                                        ),
                                      }
                                    : p
                                )
                              )
                            }}
                          />
                        </td>
                        <td className="py-2 pr-3">
                          <select
                            className="w-28 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-800 dark:bg-slate-950"
                            value={c.grade}
                            onChange={(e) => {
                              const v = e.target.value
                              setSemesters((prev) =>
                                prev.map((p, i) =>
                                  i === semIdx
                                    ? {
                                        ...p,
                                        courses: p.courses.map((cc, j) =>
                                          j === cIdx ? { ...cc, grade: v } : cc
                                        ),
                                      }
                                    : p
                                )
                              )
                            }}
                          >
                            {GRADE_OPTIONS.map((g) => (
                              <option key={g} value={g}>
                                {g}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-2 pr-3 text-right">
                          <Button
                            variant="ghost"
                            onClick={() => {
                              setSemesters((prev) =>
                                prev.map((p, i) =>
                                  i === semIdx
                                    ? {
                                        ...p,
                                        courses: p.courses.filter((_, j) => j !== cIdx),
                                      }
                                    : p
                                )
                              )
                            }}
                          >
                            Remove
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-3">
                <Button
                  variant="secondary"
                  onClick={() => {
                    setSemesters((prev) =>
                      prev.map((p, i) =>
                        i === semIdx
                          ? { ...p, courses: [...p.courses, emptyCourse()] }
                          : p
                      )
                    )
                  }}
                >
                  Add subject
                </Button>
              </div>
            </Card>
          )
        })}
      </div>

      <Card className="p-5">
        <div className="text-sm text-slate-600 dark:text-slate-300">
          CGPA:{' '}
          <span className="text-lg font-black text-slate-900 dark:text-white">
            {cgpa ?? '—'}
          </span>
        </div>
        <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Grade mapping: O=10, A+=9, A=8, B+=7, B=6, C=5, P=4, F=0
        </div>
      </Card>
    </div>
  )
}

