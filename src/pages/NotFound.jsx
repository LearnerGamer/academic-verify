import { Link } from 'react-router-dom'
import Button from '../components/common/Button.jsx'
import Navbar from '../components/layout/Navbar.jsx'

export default function NotFound() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container-page py-16">
        <div className="text-3xl font-black text-slate-900 dark:text-white">
          Page not found
        </div>
        <div className="mt-2 text-slate-600 dark:text-slate-300">
          The page you requested doesn’t exist.
        </div>
        <div className="mt-6">
          <Button as={Link} to="/" variant="secondary">
            Back to home
          </Button>
        </div>
      </div>
    </div>
  )
}

