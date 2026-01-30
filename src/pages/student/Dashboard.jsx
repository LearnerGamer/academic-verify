import Card from '../../components/common/Card.jsx'

export default function StudentDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <div className="text-2xl font-black text-slate-900 dark:text-white">
          Student dashboard
        </div>
        <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Upload certificates, calculate CGPA, and manage your public profile.
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="p-5">Certificates (coming next)</Card>
        <Card className="p-5">GPA / CGPA (coming next)</Card>
      </div>
    </div>
  )
}

