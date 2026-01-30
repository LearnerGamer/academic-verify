import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import { ROLES } from '../utils/constants.js'
import Loader from '../components/common/Loader.jsx'

export default function RoleHome() {
  const { loading, role } = useAuth()
  if (loading) return <Loader />

  if (role === ROLES.STUDENT) return <Navigate to="/app/student" replace />
  if (role === ROLES.ADMIN) return <Navigate to="/app/admin" replace />
  if (role === ROLES.EMPLOYER) return <Navigate to="/app/employer/search" replace />
  return <Navigate to="/" replace />
}

