import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Card from '../../components/common/Card.jsx'
import Button from '../../components/common/Button.jsx'
import Input from '../../components/common/Input.jsx'
import Alert from '../../components/common/Alert.jsx'
import Badge from '../../components/common/Badge.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { studentHasVerifiedCertificate } from '../../services/certificateService.js'
import { updateMyProfile } from '../../services/profileService.js'

export default function StudentProfile() {
  const { user, profile, refreshProfile } = useAuth()
  const [locked, setLocked] = useState(false)
  const [saving, setSaving] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  const publicUrl = useMemo(() => `/profile/${user?.id ?? ''}`, [user?.id])

  const [form, setForm] = useState({
    full_name: '',
    university: '',
    cgpa: '',
    public_visible: true,
  })

  useEffect(() => {
    setForm({
      full_name: profile?.full_name ?? '',
      university: profile?.university ?? '',
      cgpa: profile?.cgpa ?? '',
      public_visible: profile?.public_visible ?? true,
    })
  }, [profile])

  useEffect(() => {
    let cancelled = false
    async function loadLock() {
      if (!user?.id) return
      try {
        const has = await studentHasVerifiedCertificate(user.id)
        if (!cancelled) setLocked(has)
      } catch {
        // ignore (still allow UI; RLS will enforce)
      }
    }
    loadLock()
    return () => {
      cancelled = true
    }
  }, [user?.id])

  async function onSave() {
    if (!user?.id) return
    setSaving(true)
    setErrorMsg('')
    setSuccessMsg('')
    try {
      const patch = {
        full_name: form.full_name,
        university: form.university,
        public_visible: !!form.public_visible,
      }
      await updateMyProfile(user.id, patch)
      await refreshProfile()
      setSuccessMsg('Profile updated.')
    } catch (e) {
      setErrorMsg(e?.message ?? 'Update failed (you may be locked after verification).')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            Public profile
          </div>
          <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Share your profile link. Profile edits are disabled after verification.
          </div>
        </div>
        <div className="flex items-center gap-2">
          {locked ? <Badge tone="indigo">Blockchain Verified (locked)</Badge> : null}
          <Button as={Link} to={publicUrl} variant="secondary">
            View public page
          </Button>
        </div>
      </div>

      {errorMsg ? (
        <Alert tone="danger" title="Could not update">
          {errorMsg}
        </Alert>
      ) : null}
      {successMsg ? (
        <Alert tone="success" title="Done">
          {successMsg}
        </Alert>
      ) : null}

      <Card className="p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Full name"
            value={form.full_name}
            onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
            disabled={locked}
          />
          <Input
            label="University"
            value={form.university}
            onChange={(e) => setForm((f) => ({ ...f, university: e.target.value }))}
            disabled={locked}
          />
          <div className="sm:col-span-2">
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={!!form.public_visible}
                onChange={(e) =>
                  setForm((f) => ({ ...f, public_visible: e.target.checked }))
                }
              />
              Make my profile public
            </label>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Public profiles can be viewed at <span className="font-mono">{publicUrl}</span>.
            </div>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <Button onClick={onSave} disabled={saving || locked}>
            {locked ? 'Locked after verification' : saving ? 'Saving…' : 'Save changes'}
          </Button>
        </div>
      </Card>
    </div>
  )
}

