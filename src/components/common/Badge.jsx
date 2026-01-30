import { CERT_STATUS } from '../../utils/constants.js'

export default function Badge({ tone = 'slate', children }) {
  const tones = {
    slate: 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-100',
    green: 'bg-emerald-200 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-100',
    amber: 'bg-amber-200 text-amber-900 dark:bg-amber-900/40 dark:text-amber-100',
    rose: 'bg-rose-200 text-rose-900 dark:bg-rose-900/40 dark:text-rose-100',
    indigo:
      'bg-indigo-200 text-indigo-900 dark:bg-indigo-900/40 dark:text-indigo-100',
  }

  return (
    <span
      className={[
        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold',
        tones[tone] ?? tones.slate,
      ].join(' ')}
    >
      {children}
    </span>
  )
}

export function CertificateStatusBadge({ status }) {
  const normalized = (status ?? '').toLowerCase()
  if (normalized === CERT_STATUS.VERIFIED)
    return <Badge tone="green">Verified</Badge>
  if (normalized === CERT_STATUS.REJECTED)
    return <Badge tone="rose">Rejected</Badge>
  return <Badge tone="amber">Pending</Badge>
}

