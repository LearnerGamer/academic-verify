import { NavLink } from 'react-router-dom'
import {
  BadgeCheck,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Search,
  ShieldCheck,
} from 'lucide-react'
import { ROLES } from '../../utils/constants.js'
import { useAuth } from '../../hooks/useAuth.js'

function SideItem({ to, icon: Icon, children }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        [
          'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition',
          isActive
            ? 'bg-indigo-600 text-white'
            : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900',
        ].join(' ')
      }
    >
      <Icon className="h-4 w-4" />
      <span>{children}</span>
    </NavLink>
  )
}

export default function Sidebar() {
  const { role } = useAuth()

  const items =
    role === ROLES.STUDENT
      ? [
          { to: '/app/student', label: 'Overview', icon: LayoutDashboard },
          { to: '/app/student/certificates', label: 'Certificates', icon: BadgeCheck },
          { to: '/app/student/gpa', label: 'GPA Calculator', icon: GraduationCap },
          { to: '/app/student/resume', label: 'Resume', icon: FileText },
          { to: '/app/student/profile', label: 'Public Profile', icon: ShieldCheck },
        ]
      : role === ROLES.ADMIN
        ? [
            { to: '/app/admin', label: 'Overview', icon: LayoutDashboard },
            { to: '/app/admin/verification', label: 'Verification Queue', icon: BadgeCheck },
            { to: '/app/admin/audit', label: 'Audit Log', icon: FileText },
          ]
        : role === ROLES.EMPLOYER
          ? [{ to: '/app/employer/search', label: 'Search Profiles', icon: Search }]
          : []

  return (
    <aside className="w-full border-r border-slate-200 bg-white/60 p-4 dark:border-slate-900 dark:bg-slate-950/20 lg:h-[calc(100vh-4rem)] lg:w-64">
      <div className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {role ? `${role} menu` : 'Menu'}
      </div>
      <div className="flex flex-col gap-1">
        {items.map((it) => (
          <SideItem key={it.to} to={it.to} icon={it.icon}>
            {it.label}
          </SideItem>
        ))}
      </div>
    </aside>
  )
}

