
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react'
import { useNavigate } from 'react-router'
import authApi from '../api/authApi'

const AuthContext = createContext(null)
const AUTH_SESSION_KEY = 'auth:previously-authenticated'

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState('loading')
  const [sessionExpired, setSessionExpired] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const restoreSession = async () => {
      const hadAuthenticatedSession =
        sessionStorage.getItem(AUTH_SESSION_KEY) === 'true'

      try {
        const response = await authApi.getCurrentUser(true)

        const currentUser =
          response.data?.user || response.data || response.user

        sessionStorage.setItem(AUTH_SESSION_KEY, 'true')
        setUser(currentUser)
        setStatus('authenticated')
      } catch (error) {
        const expired =
          hadAuthenticatedSession && error.response?.status === 401

        if (expired) {
          sessionStorage.removeItem(AUTH_SESSION_KEY)
          setSessionExpired(true)
        }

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
      setSessionExpired(true)
      sessionStorage.removeItem(AUTH_SESSION_KEY)

      navigate('/login', {
        replace: true,
        state: {
          message: 'Session expired',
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
    setSessionExpired(false)
    sessionStorage.setItem(AUTH_SESSION_KEY, 'true')

    return response
  }

  const logout = async () => {
    try {
      await authApi.logout()
    } finally {
      setUser(null)
      setStatus('guest')
      setSessionExpired(false)
      sessionStorage.removeItem(AUTH_SESSION_KEY)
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
        sessionExpired,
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

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
