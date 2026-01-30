import { Navigate, Outlet } from 'react-router-dom'
import Loader from '../components/common/Loader.jsx'
import { useAuth } from '../hooks/useAuth.js'

export default function RoleRoute({ allow }) {
  const { loading, user, role } = useAuth()

  if (loading) return <Loader />
  if (!user) return <Navigate to="/login" replace />
  if (!role || !allow?.includes(role)) return <Navigate to="/" replace />
  return <Outlet />
}

