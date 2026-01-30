import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Card from '../../components/common/Card.jsx'
import Button from '../../components/common/Button.jsx'
import Alert from '../../components/common/Alert.jsx'
import Loader from '../../components/common/Loader.jsx'
import Badge from '../../components/common/Badge.jsx'
import { getEmployerProfile } from '../../services/employerService.js'
import { createSignedUrl } from '../../services/storageService.js'

export default function EmployerCandidateProfile() {
  const { id } = useParams()
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [data, setData] = useState(null)
  const [resumeUrl, setResumeUrl] = useState('')

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setErrorMsg('')
      setResumeUrl('')
      try {
        const p = await getEmployerProfile(id)
        if (!cancelled) setData(p)
      } catch (e) {
        if (!cancelled) setErrorMsg(e?.message ?? 'Profile not found')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    if (id) load()
    return () => {
      cancelled = true
    }
  }, [id])

  async function onDownload() {
    if (!data?.resume_path) return
    setErrorMsg('')
    try {
      const url = await createSignedUrl({
        bucket: data.resume_bucket ?? 'resumes',
        path: data.resume_path,
        expiresIn: 60,
      })
      setResumeUrl(url)
      window.open(url, '_blank', 'noreferrer')
    } catch (e) {
      setErrorMsg(e?.message ?? 'Could not create download link')
    }
  }

  if (loading) return <Loader label="Loading candidate…" />

  if (errorMsg)
    return (
      <Alert tone="danger" title="Could not load">
        {errorMsg}
      </Alert>
    )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            Candidate profile
          </div>
          <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Read-only profile from verified database records.
          </div>
        </div>
        <div className="flex items-center gap-2">
          {data?.has_verified_credentials ? (
            <Badge tone="green">Verified</Badge>
          ) : (
            <Badge tone="amber">Pending</Badge>
          )}
          <Button as={Link} to={`/profile/${id}`} variant="secondary">
            Public link
          </Button>
        </div>
      </div>

      <Card className="p-6">
        <div className="text-xl font-bold text-slate-900 dark:text-white">
          {data?.full_name ?? 'Student'}
        </div>
        <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          {data?.university ?? '—'}
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950/30">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              CGPA
            </div>
            <div className="mt-1 text-lg font-black text-slate-900 dark:text-white">
              {data?.cgpa ?? '—'}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950/30">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Resume
            </div>
            <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
              {data?.resume_path ? 'Available' : 'Not uploaded'}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950/30">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Credentials
            </div>
            <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
              {data?.has_verified_credentials ? 'Verified' : 'Pending'}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <Button
            onClick={onDownload}
            disabled={!data?.resume_path || !data?.has_verified_credentials}
          >
            Download verified resume
          </Button>
          {resumeUrl ? (
            <Button as="a" href={resumeUrl} target="_blank" rel="noreferrer" variant="ghost">
              Open link
            </Button>
          ) : null}
        </div>

        {!data?.has_verified_credentials ? (
          <div className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            Resume download is enabled only after at least one certificate is verified.
          </div>
        ) : null}
      </Card>
    </div>
  )
}

