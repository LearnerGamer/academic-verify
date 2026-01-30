import { Outlet } from 'react-router-dom'
import Navbar from './Navbar.jsx'
import Sidebar from './Sidebar.jsx'

export default function DashboardLayout() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container-page py-6">
        <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
          <Sidebar />
          <main className="min-w-0">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}

