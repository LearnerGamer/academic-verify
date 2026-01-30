import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Card from '../../components/common/Card.jsx'
import Button from '../../components/common/Button.jsx'
import Input from '../../components/common/Input.jsx'
import Alert from '../../components/common/Alert.jsx'
import Loader from '../../components/common/Loader.jsx'
import Badge from '../../components/common/Badge.jsx'
import { searchPublicProfiles } from '../../services/employerService.js'

export default function EmployerSearch() {
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [items, setItems] = useState([])

  const [university, setUniversity] = useState('')
  const [minCgpa, setMinCgpa] = useState('')
  const [verifiedOnly, setVerifiedOnly] = useState(false)

  async function runSearch() {
    setLoading(true)
    setErrorMsg('')
    try {
      const min = minCgpa === '' ? null : Number(minCgpa)
      const data = await searchPublicProfiles({
        university: university.trim() || null,
        minCgpa: typeof min === 'number' && Number.isFinite(min) ? min : null,
        verifiedOnly,
      })
      setItems(data)
    } catch (e) {
      setErrorMsg(e?.message ?? 'Search failed')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    runSearch()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            Search profiles
          </div>
          <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Filter by university, CGPA, and verified status.
          </div>
        </div>
        <Button onClick={runSearch} disabled={loading}>
          {loading ? 'Searching…' : 'Search'}
        </Button>
      </div>

      <Card className="p-5">
        <div className="grid gap-4 md:grid-cols-3">
          <Input
            label="University"
            value={university}
            onChange={(e) => setUniversity(e.target.value)}
            placeholder="e.g. ABC University"
          />
          <Input
            label="Min CGPA"
            type="number"
            step="0.01"
            min="0"
            max="10"
            value={minCgpa}
            onChange={(e) => setMinCgpa(e.target.value)}
            placeholder="e.g. 8.0"
          />
          <label className="mt-7 flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
            />
            Verified only
          </label>
        </div>
      </Card>

      {errorMsg ? (
        <Alert tone="danger" title="Search failed">
          {errorMsg}
        </Alert>
      ) : null}

      {loading ? (
        <Loader label="Searching…" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <Card key={p.id} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                    {p.full_name ?? 'Student'}
                  </div>
                  <div className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
                    {p.university ?? '—'}
                  </div>
                </div>
                {p.has_verified_credentials ? (
                  <Badge tone="green">Verified</Badge>
                ) : (
                  <Badge tone="amber">Pending</Badge>
                )}
              </div>

              <div className="mt-4 text-sm text-slate-600 dark:text-slate-300">
                CGPA:{' '}
                <span className="font-semibold text-slate-900 dark:text-white">
                  {p.cgpa ?? '—'}
                </span>
              </div>

              <div className="mt-4 flex gap-2">
                <Button
                  as={Link}
                  to={`/app/employer/candidate/${p.id}`}
                  variant="secondary"
                >
                  View
                </Button>
                <Button as={Link} to={`/profile/${p.id}`} variant="ghost">
                  Public link
                </Button>
              </div>
            </Card>
          ))}
          {items.length === 0 ? (
            <div className="text-sm text-slate-600 dark:text-slate-300">
              No matches.
            </div>
          ) : null}
        </div>
      )}
    </div>
  )
}

