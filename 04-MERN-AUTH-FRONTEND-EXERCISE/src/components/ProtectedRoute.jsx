
import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../context/AuthContext'

const ProtectedRoute = () => {
  const { status, sessionExpired } = useAuth()

  if (status === 'loading') {
    return <p>Checking session...</p>
  }

  if (status === 'guest') {
    return (
      <Navigate
        to="/login"
        replace
        state={sessionExpired ? { message: 'Session expired' } : undefined}
      />
    )
  }

  return <Outlet />
}

export default ProtectedRoute
