
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'

const DashboardPage = () => {
  const { user, logout, reloadUser } = useAuth()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleLogout = async () => {
    setLoading(true)

    try {
      await logout()
    } catch {
      setMessage('Logout request failed. Local session cleared.')
    } finally {
      navigate('/login', { replace: true })
      setLoading(false)
    }
  }

  const handleReload = async () => {
    setLoading(true)
    setMessage('')

    try {
      await reloadUser()
      setMessage('Profile refreshed successfully.')
    } catch (error) {
      if (!error.response) {
        setMessage('Cannot reach the server. Please try again.')
      } else {
        setMessage(error.response.data?.message || 'Unable to reload profile')
      }
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    return <p>Loading profile...</p>
  }

  const role = String(user.role || '').toUpperCase()

  return (
    <div className="container">
      <h1>
        {role === 'ADMIN'
          ? 'Admin Dashboard'
          : 'Customer Dashboard'}
      </h1>

      <h2>My Profile</h2>

      <p><strong>Name:</strong> {user.name}</p>
      <p><strong>Email:</strong> {user.email}</p>
      <p><strong>Age:</strong> {user.age}</p>
      <p><strong>Role:</strong> {user.role}</p>

      {message && <p className="message">{message}</p>}

      <button onClick={handleReload} disabled={loading}>
        Reload Profile
      </button>

      <button onClick={handleLogout} disabled={loading}>
        {loading ? 'Please wait...' : 'Logout'}
      </button>
    </div>
  )
}

export default DashboardPage
