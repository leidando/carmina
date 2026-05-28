import { createContext, useEffect, useState } from 'react'
import api from '../api/api'
import { toast } from 'react-toastify'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('carmina_access_token')
    if (token) {
      api.get('/users/me/').then((response) => {
        setUser(response.data.user)
      }).catch(() => {
        localStorage.removeItem('carmina_access_token')
      }).finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const login = async (email, password) => {
    const response = await api.post('/auth/token/', { email, password })
    localStorage.setItem('carmina_access_token', response.data.access)
    const profile = await api.get('/users/me/')
    setUser(profile.data.user)
    toast.success('Logged in successfully')
  }

  const logout = () => {
    localStorage.removeItem('carmina_access_token')
    setUser(null)
    toast.info('Logged out')
  }

  const register = async (payload) => {
    await api.post('/users/register/', payload)
    toast.success('Registration successful. Check email for verification.')
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  )
}

export default AuthContext
