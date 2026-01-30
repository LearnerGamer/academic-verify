import { Link } from 'react-router-dom'
import { ShieldCheck, Upload, Search } from 'lucide-react'
import Button from '../../components/common/Button.jsx'
import Card from '../../components/common/Card.jsx'
import Navbar from '../../components/layout/Navbar.jsx'

export default function Landing() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container-page py-16">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
              <ShieldCheck className="h-4 w-4 text-indigo-500" />
              Blockchain-inspired credential verification (hashing)
            </div>
            <h1 className="mt-4 text-4xl font-black tracking-tight text-slate-900 dark:text-white sm:text-5xl">
              Verify academic credentials with confidence.
            </h1>
            <p className="mt-4 max-w-xl text-base text-slate-600 dark:text-slate-300">
              Students upload certificates and build a shareable profile. Admins
              verify records. Employers search and download verified resumes.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button as={Link} to="/register">
                Get started
              </Button>
              <Button as={Link} to="/login" variant="secondary">
                Login
              </Button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="p-5">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-600/10 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                  <Upload className="h-5 w-5" />
                </div>
                <div className="text-sm font-semibold">Upload & hash</div>
              </div>
              <div className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Certificates are hashed with SHA-256 to simulate an immutable
                ledger record.
              </div>
            </Card>
            <Card className="p-5">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-600/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div className="text-sm font-semibold">Admin verification</div>
              </div>
              <div className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Institutions approve/reject credentials with an audit trail.
              </div>
            </Card>
            <Card className="p-5 sm:col-span-2">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-sky-600/10 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
                  <Search className="h-5 w-5" />
                </div>
                <div className="text-sm font-semibold">Employer search</div>
              </div>
              <div className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Filter candidates by CGPA, university, and verification status.
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

