
import axiosClient from './axiosClient'

const authApi = {
  register: async (userData) => {
    const response = await axiosClient.post('/auth/register', userData)
    return response.data
  },

  login: async (credentials) => {
    const response = await axiosClient.post('/auth/login', credentials)
    return response.data
  },

  getCurrentUser: async (silent = false) => {
    const response = await axiosClient.get('/auth/me', {
      skipAuthRedirect: silent,
    })
    return response.data
  },

  logout: async () => {
    const response = await axiosClient.post('/auth/logout')
    return response.data
  },
}

export default authApi
