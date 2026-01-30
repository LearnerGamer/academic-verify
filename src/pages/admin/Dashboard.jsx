import Card from '../../components/common/Card.jsx'

export default function AdminDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <div className="text-2xl font-black text-slate-900 dark:text-white">
          Admin dashboard
        </div>
        <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Review pending verifications and maintain an audit log.
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">Pending (next)</Card>
        <Card className="p-5">Verified (next)</Card>
        <Card className="p-5">Rejected (next)</Card>
      </div>
    </div>
  )
}

