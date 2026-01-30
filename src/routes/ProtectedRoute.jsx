import { Navigate, Outlet } from 'react-router-dom'
import Loader from '../components/common/Loader.jsx'
import { useAuth } from '../hooks/useAuth.js'

export default function ProtectedRoute() {
  const { loading, user } = useAuth()

  if (loading) return <Loader />
  if (!user) return <Navigate to="/login" replace />
  return <Outlet />
}

