import { useContext } from 'react'
import { Navigate } from 'react-router-dom'
import AuthContext from '../contexts/AuthContext'

export default function AdminRoute({ children }) {
  const { user, loading } = useContext(AuthContext)
  if (loading) return <div className="py-16 text-center">Loading admin session...</div>
  if (!user || !user.is_admin) return <Navigate to="/login" replace />
  return children
}
