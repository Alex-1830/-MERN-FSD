
import axios from 'axios'

const axiosClient = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
})

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || ''

    const isAuthRequest =
      url.includes('/auth/login') ||
      url.includes('/auth/register') ||
      url.includes('/auth/logout')

    const isSilentSessionCheck =
      error.config?.skipAuthRedirect === true

    if (
      error.response?.status === 401 &&
      !isAuthRequest &&
      !isSilentSessionCheck
    ) {
      window.dispatchEvent(new Event('auth:session-expired'))
    }

    return Promise.reject(error)
  }
)

export default axiosClient
