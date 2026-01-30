import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import Navbar from '../../components/layout/Navbar.jsx'
import Card from '../../components/common/Card.jsx'
import Loader from '../../components/common/Loader.jsx'
import Alert from '../../components/common/Alert.jsx'
import Badge from '../../components/common/Badge.jsx'
import { getPublicProfile } from '../../services/profileService.js'

export default function PublicProfile() {
  const { id } = useParams()
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [data, setData] = useState(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setErrorMsg('')
      try {
        const p = await getPublicProfile(id)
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

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container-page py-10">
        <div className="text-2xl font-black text-slate-900 dark:text-white">
          Public profile
        </div>
        <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Profile id: <span className="font-mono">{id}</span>
        </div>

        <div className="mt-6">
          {loading ? (
            <Loader label="Loading public profile…" />
          ) : errorMsg ? (
            <Alert tone="danger" title="Could not load">
              {errorMsg}
            </Alert>
          ) : (
            <Card className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-xl font-bold text-slate-900 dark:text-white">
                    {data?.full_name ?? 'Student'}
                  </div>
                  <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    {data?.university ?? '—'}
                  </div>
                </div>
                {data?.has_verified_credentials ? (
                  <Badge tone="indigo">Blockchain Verified</Badge>
                ) : (
                  <Badge tone="amber">Unverified</Badge>
                )}
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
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
                    Visibility
                  </div>
                  <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                    Public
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

              <div className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                Note: Resume download is available to logged-in employers.
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

