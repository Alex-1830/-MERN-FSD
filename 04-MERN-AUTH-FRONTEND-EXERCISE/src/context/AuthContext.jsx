
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react'
import { useNavigate } from 'react-router'
import authApi from '../api/authApi'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState('loading')
  const navigate = useNavigate()

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const response = await authApi.getCurrentUser(true)

        const currentUser =
          response.data?.user || response.data || response.user

        setUser(currentUser)
        setStatus('authenticated')
      } catch {
        setUser(null)
        setStatus('guest')
      }
    }

    restoreSession()
  }, [])

  useEffect(() => {
    const handleSessionExpired = () => {
      setUser(null)
      setStatus('guest')

      navigate('/login', {
        replace: true,
        state: {
          message: 'Session expired. Please log in again.',
        },
      })
    }

    window.addEventListener(
      'auth:session-expired',
      handleSessionExpired
    )

    return () => {
      window.removeEventListener(
        'auth:session-expired',
        handleSessionExpired
      )
    }
  }, [navigate])

  const register = async (userData) => {
    return await authApi.register(userData)
  }

  const login = async (credentials) => {
    const response = await authApi.login(credentials)

    const currentUser =
      response.data?.user || response.data || response.user

    setUser(currentUser)
    setStatus('authenticated')

    return response
  }

  const logout = async () => {
    try {
      await authApi.logout()
    } finally {
      setUser(null)
      setStatus('guest')
    }
  }

  const reloadUser = async () => {
    const response = await authApi.getCurrentUser()

    const currentUser =
      response.data?.user || response.data || response.user

    setUser(currentUser)
    setStatus('authenticated')

    return currentUser
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        status,
        register,
        login,
        logout,
        reloadUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
