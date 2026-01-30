import { useCallback, useMemo, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { FileText } from 'lucide-react'
import Card from '../../components/common/Card.jsx'
import Button from '../../components/common/Button.jsx'
import Alert from '../../components/common/Alert.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { MAX_UPLOAD_BYTES } from '../../utils/constants.js'
import { uploadToBucket, createSignedUrl } from '../../services/storageService.js'
import { updateMyProfile } from '../../services/profileService.js'

function sanitizeFilename(name) {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_')
}

export default function StudentResume() {
  const { user, profile, refreshProfile } = useAuth()
  const [busy, setBusy] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [signedUrl, setSignedUrl] = useState('')

  const accept = useMemo(() => ({ 'application/pdf': ['.pdf'] }), [])

  const onDrop = useCallback(
    async (acceptedFiles, fileRejections) => {
      if (!user?.id) return
      setErrorMsg('')
      setSignedUrl('')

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
        const path = `${user.id}/${Date.now()}-${sanitizeFilename(file.name)}`
        await uploadToBucket({ bucket: 'resumes', path, file, upsert: true })
        await updateMyProfile(user.id, { resume_bucket: 'resumes', resume_path: path })
        await refreshProfile()
        const url = await createSignedUrl({ bucket: 'resumes', path, expiresIn: 60 })
        setSignedUrl(url)
      } catch (e) {
        setErrorMsg(e?.message ?? 'Upload failed (you may be locked after verification).')
      } finally {
        setBusy(false)
      }
    },
    [refreshProfile, user?.id]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    maxSize: MAX_UPLOAD_BYTES,
    multiple: false,
    disabled: !user?.id || busy,
  })

  async function onPreview() {
    if (!profile?.resume_path) return
    setErrorMsg('')
    try {
      const url = await createSignedUrl({
        bucket: profile.resume_bucket ?? 'resumes',
        path: profile.resume_path,
        expiresIn: 60,
      })
      setSignedUrl(url)
    } catch (e) {
      setErrorMsg(e?.message ?? 'Could not create preview link')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            Resume
          </div>
          <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Upload a PDF resume (max 5MB). Employers can download verified resumes.
          </div>
        </div>
        <Button variant="secondary" onClick={onPreview} disabled={!profile?.resume_path}>
          Preview link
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
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-slate-900/5 text-slate-900 dark:bg-white/10 dark:text-white">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                {busy
                  ? 'Uploading…'
                  : isDragActive
                    ? 'Drop the PDF here'
                    : 'Drag & drop, or click to upload'}
              </div>
              <div className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                PDF only (max 5MB)
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 text-sm text-slate-600 dark:text-slate-300">
          Current file:{' '}
          <span className="font-mono">{profile?.resume_path ?? '—'}</span>
        </div>
      </Card>

      {signedUrl ? (
        <Card className="overflow-hidden">
          <div className="border-b border-slate-200 px-5 py-4 text-sm font-semibold text-slate-900 dark:border-slate-800 dark:text-white">
            Preview (60s signed URL)
          </div>
          <div className="h-[70vh]">
            <object
              data={signedUrl}
              type="application/pdf"
              className="h-full w-full"
            >
              <div className="p-5 text-sm text-slate-600 dark:text-slate-300">
                Could not render PDF preview.{' '}
                <a className="text-indigo-600 dark:text-indigo-300" href={signedUrl} target="_blank" rel="noreferrer">
                  Open in new tab
                </a>
                .
              </div>
            </object>
          </div>
        </Card>
      ) : null}
    </div>
  )
}

