import { useEffect, useMemo, useState } from 'react'
import Card from '../../components/common/Card.jsx'
import Button from '../../components/common/Button.jsx'
import Alert from '../../components/common/Alert.jsx'
import Loader from '../../components/common/Loader.jsx'
import Modal from '../../components/common/Modal.jsx'
import Input from '../../components/common/Input.jsx'
import Badge from '../../components/common/Badge.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { createSignedUrl } from '../../services/storageService.js'
import {
  adminSetCertificateStatus,
  listPendingCertificates,
} from '../../services/certificateService.js'
import { CERT_STATUS } from '../../utils/constants.js'

function isPdf(path) {
  return String(path ?? '').toLowerCase().endsWith('.pdf')
}

export default function AdminVerification() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [items, setItems] = useState([])

  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [notes, setNotes] = useState('')
  const [actionBusy, setActionBusy] = useState(false)

  async function refresh() {
    setLoading(true)
    setErrorMsg('')
    try {
      const data = await listPendingCertificates()
      setItems(data)
    } catch (e) {
      setErrorMsg(e?.message ?? 'Failed to load queue')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  async function openReview(item) {
    setActive(item)
    setNotes('')
    setPreviewUrl('')
    setOpen(true)
    try {
      const url = await createSignedUrl({
        bucket: item.file_bucket ?? 'certificates',
        path: item.file_path,
        expiresIn: 120,
      })
      setPreviewUrl(url)
    } catch (e) {
      setErrorMsg(e?.message ?? 'Could not create preview link')
    }
  }

  const student = useMemo(() => active?.student ?? null, [active])

  async function setStatus(status) {
    if (!active?.id || !user?.id) return
    setActionBusy(true)
    setErrorMsg('')
    try {
      await adminSetCertificateStatus({
        certificateId: active.id,
        status,
        adminId: user.id,
        notes,
      })
      setOpen(false)
      setActive(null)
      await refresh()
    } catch (e) {
      setErrorMsg(e?.message ?? 'Update failed')
    } finally {
      setActionBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            Verification queue
          </div>
          <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Review pending certificate uploads and approve/reject with notes.
          </div>
        </div>
        <Button variant="secondary" onClick={refresh} disabled={loading}>
          Refresh
        </Button>
      </div>

      {errorMsg ? (
        <Alert tone="danger" title="Admin action failed">
          {errorMsg}
        </Alert>
      ) : null}

      {loading ? (
        <Loader label="Loading pending queue…" />
      ) : (
        <Card className="overflow-hidden">
          <div className="border-b border-slate-200 px-5 py-4 text-sm font-semibold text-slate-900 dark:border-slate-800 dark:text-white">
            Pending requests ({items.length})
          </div>
          {items.length === 0 ? (
            <div className="px-5 py-10 text-sm text-slate-600 dark:text-slate-300">
              No pending requests.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3">Student</th>
                    <th className="px-5 py-3">University</th>
                    <th className="px-5 py-3">Title</th>
                    <th className="px-5 py-3">Hash</th>
                    <th className="px-5 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {items.map((c) => (
                    <tr key={c.id}>
                      <td className="px-5 py-3">
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {c.student?.full_name ?? c.student?.id ?? '—'}
                        </div>
                      </td>
                      <td className="px-5 py-3 text-slate-600 dark:text-slate-300">
                        {c.student?.university ?? c.university ?? '—'}
                      </td>
                      <td className="px-5 py-3 text-slate-600 dark:text-slate-300">
                        {c.title ?? '—'}
                      </td>
                      <td className="px-5 py-3">
                        <div className="max-w-xs truncate font-mono text-xs text-slate-500 dark:text-slate-400">
                          {c.file_hash}
                        </div>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <Button variant="secondary" onClick={() => openReview(c)}>
                          Review
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      <Modal
        open={open}
        title="Certificate review"
        onClose={() => (actionBusy ? null : setOpen(false))}
        footer={
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {active ? <Badge tone="amber">Pending</Badge> : null}
            </div>
            <div className="flex gap-2">
              <Button
                variant="danger"
                onClick={() => setStatus(CERT_STATUS.REJECTED)}
                disabled={actionBusy}
              >
                Reject
              </Button>
              <Button
                onClick={() => setStatus(CERT_STATUS.VERIFIED)}
                disabled={actionBusy}
              >
                Approve
              </Button>
            </div>
          </div>
        }
      >
        {active ? (
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="p-4">
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                Student info
              </div>
              <div className="mt-2 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <div>
                  <span className="font-semibold">Name:</span>{' '}
                  {student?.full_name ?? '—'}
                </div>
                <div>
                  <span className="font-semibold">University:</span>{' '}
                  {student?.university ?? active.university ?? '—'}
                </div>
                <div>
                  <span className="font-semibold">CGPA:</span> {student?.cgpa ?? '—'}
                </div>
                <div>
                  <span className="font-semibold">Hash:</span>{' '}
                  <span className="font-mono break-all text-xs">{active.file_hash}</span>
                </div>
              </div>

              <div className="mt-4">
                <Input
                  label="Notes (optional)"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Reason / remarks"
                />
              </div>
            </Card>

            <Card className="p-4">
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                Certificate preview
              </div>
              <div className="mt-3 h-[60vh] overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                {previewUrl ? (
                  isPdf(active.file_path) ? (
                    <object
                      data={previewUrl}
                      type="application/pdf"
                      className="h-full w-full"
                    >
                      <div className="p-4 text-sm text-slate-600 dark:text-slate-300">
                        Could not render PDF.{' '}
                        <a
                          className="text-indigo-600 dark:text-indigo-300"
                          href={previewUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Open in new tab
                        </a>
                        .
                      </div>
                    </object>
                  ) : (
                    <img
                      src={previewUrl}
                      alt="Certificate preview"
                      className="h-full w-full object-contain bg-white dark:bg-slate-950"
                      loading="lazy"
                    />
                  )
                ) : (
                  <div className="grid h-full place-items-center text-sm text-slate-600 dark:text-slate-300">
                    No preview available
                  </div>
                )}
              </div>
            </Card>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}

