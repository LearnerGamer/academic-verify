import { useCallback, useEffect, useMemo, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { FileUp, RefreshCw } from 'lucide-react'
import Card from '../../components/common/Card.jsx'
import Button from '../../components/common/Button.jsx'
import Alert from '../../components/common/Alert.jsx'
import Loader from '../../components/common/Loader.jsx'
import { CertificateStatusBadge } from '../../components/common/Badge.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { MAX_UPLOAD_BYTES } from '../../utils/constants.js'
import { sha256File } from '../../utils/hashGenerator.js'
import { uploadToBucket } from '../../services/storageService.js'
import {
  createCertificate,
  listMyCertificates,
} from '../../services/certificateService.js'

function sanitizeFilename(name) {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_')
}

export default function StudentCertificates() {
  const { user, profile } = useAuth()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const canUpload = !!user?.id

  const accept = useMemo(
    () => ({
      'application/pdf': ['.pdf'],
      'image/*': ['.png', '.jpg', '.jpeg', '.webp'],
    }),
    []
  )

  const refresh = useCallback(async () => {
    if (!user?.id) return
    setLoading(true)
    setErrorMsg('')
    try {
      const data = await listMyCertificates(user.id)
      setItems(data)
    } catch (e) {
      setErrorMsg(e?.message ?? 'Failed to load certificates')
    } finally {
      setLoading(false)
    }
  }, [user?.id])

  useEffect(() => {
    refresh()
  }, [refresh])

  const onDrop = useCallback(
    async (acceptedFiles, fileRejections) => {
      if (!user?.id) return
      setErrorMsg('')

      const rejection = fileRejections?.[0]
      if (rejection) {
        setErrorMsg(rejection.errors?.[0]?.message ?? 'Invalid file')
        return
      }

      const file = acceptedFiles?.[0]
      if (!file) return
      if (file.size > MAX_UPLOAD_BYTES) {
        setErrorMsg('Max file size is 5MB.')
        return
      }

      setBusy(true)
      try {
        const hash = await sha256File(file)
        const path = `${user.id}/${Date.now()}-${sanitizeFilename(file.name)}`

        await uploadToBucket({ bucket: 'certificates', path, file })
        await createCertificate({
          studentId: user.id,
          title: file.name,
          university: profile?.university ?? null,
          filePath: path,
          fileHash: hash,
        })
        await refresh()
      } catch (e) {
        setErrorMsg(e?.message ?? 'Upload failed')
      } finally {
        setBusy(false)
      }
    },
    [profile?.university, refresh, user?.id]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    maxSize: MAX_UPLOAD_BYTES,
    multiple: false,
    disabled: !canUpload || busy,
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            Certificates
          </div>
          <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Upload PDF/image (max 5MB). We generate a SHA-256 hash and track
            verification status.
          </div>
        </div>
        <Button variant="secondary" onClick={refresh} disabled={busy || loading}>
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      {errorMsg ? (
        <Alert tone="danger" title="Action failed">
          {errorMsg}
        </Alert>
      ) : null}

      <Card className="p-5">
        <div
          {...getRootProps()}
          className={[
            'cursor-pointer rounded-xl border-2 border-dashed p-6 transition',
            isDragActive
              ? 'border-indigo-400 bg-indigo-50 dark:border-indigo-500 dark:bg-indigo-950/30'
              : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700',
            busy ? 'pointer-events-none opacity-70' : '',
          ].join(' ')}
        >
          <input {...getInputProps()} />
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-600/10 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200">
              <FileUp className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                {busy
                  ? 'Uploading…'
                  : isDragActive
                    ? 'Drop the file here'
                    : 'Drag & drop, or click to upload'}
              </div>
              <div className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                Accepted: PDF, PNG, JPG, JPEG, WEBP (max 5MB)
              </div>
            </div>
          </div>
        </div>
      </Card>

      {loading ? (
        <Loader label="Loading certificates…" />
      ) : (
        <Card className="overflow-hidden">
          <div className="border-b border-slate-200 px-5 py-4 text-sm font-semibold text-slate-900 dark:border-slate-800 dark:text-white">
            Your uploads
          </div>
          {items.length === 0 ? (
            <div className="px-5 py-10 text-sm text-slate-600 dark:text-slate-300">
              No certificates yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {items.map((c) => (
                <div key={c.id} className="px-5 py-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">
                        {c.title ?? 'Certificate'}
                      </div>
                      <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Hash:{' '}
                        <span className="font-mono break-all">{c.file_hash}</span>
                      </div>
                    </div>
                    <CertificateStatusBadge status={c.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  )
}

