import { useEffect, useState } from 'react'
import Card from '../../components/common/Card.jsx'
import Button from '../../components/common/Button.jsx'
import Alert from '../../components/common/Alert.jsx'
import Loader from '../../components/common/Loader.jsx'
import Badge from '../../components/common/Badge.jsx'
import { listAuditLog } from '../../services/verificationService.js'

export default function AdminAuditLog() {
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [items, setItems] = useState([])

  async function refresh() {
    setLoading(true)
    setErrorMsg('')
    try {
      const data = await listAuditLog({ limit: 100 })
      setItems(data)
    } catch (e) {
      setErrorMsg(e?.message ?? 'Failed to load audit log')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            Audit log
          </div>
          <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Verification history (approve/reject actions).
          </div>
        </div>
        <Button variant="secondary" onClick={refresh} disabled={loading}>
          Refresh
        </Button>
      </div>

      {errorMsg ? (
        <Alert tone="danger" title="Could not load">
          {errorMsg}
        </Alert>
      ) : null}

      {loading ? (
        <Loader label="Loading audit log…" />
      ) : (
        <Card className="overflow-hidden">
          <div className="border-b border-slate-200 px-5 py-4 text-sm font-semibold text-slate-900 dark:border-slate-800 dark:text-white">
            Recent actions ({items.length})
          </div>
          {items.length === 0 ? (
            <div className="px-5 py-10 text-sm text-slate-600 dark:text-slate-300">
              No actions yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3">Action</th>
                    <th className="px-5 py-3">Student</th>
                    <th className="px-5 py-3">Admin</th>
                    <th className="px-5 py-3">Time</th>
                    <th className="px-5 py-3">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {items.map((r) => (
                    <tr key={r.id}>
                      <td className="px-5 py-3">
                        {r.action === 'approved' ? (
                          <Badge tone="green">Approved</Badge>
                        ) : (
                          <Badge tone="rose">Rejected</Badge>
                        )}
                      </td>
                      <td className="px-5 py-3 text-slate-600 dark:text-slate-300">
                        {r.student?.full_name ?? r.student?.id ?? '—'}
                      </td>
                      <td className="px-5 py-3 text-slate-600 dark:text-slate-300">
                        {r.admin?.full_name ?? r.admin?.id ?? '—'}
                      </td>
                      <td className="px-5 py-3 text-slate-600 dark:text-slate-300">
                        {new Date(r.created_at).toLocaleString()}
                      </td>
                      <td className="px-5 py-3 text-slate-600 dark:text-slate-300">
                        {r.notes ?? '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
    </div>
  )
}

