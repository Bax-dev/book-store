
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { authAPI } from '../services/api'
import { User, AuthResponse, LoginRequest, RegisterRequest } from '../types'
import toast from 'react-hot-toast'

interface AuthContextType {
  user: User | null
  token: string | null
  login: (credentials: LoginRequest) => Promise<void>
  register: (userData: RegisterRequest) => Promise<void>
  logout: () => void
  forceLogout: () => void
  updateProfile: (data: { first_name: string; last_name: string }) => Promise<void>
  changePassword: (data: { currentPassword: string; newPassword: string }) => Promise<void>
  checkAuthStatus: () => Promise<boolean>
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = sessionStorage.getItem('token')
      const storedUser = sessionStorage.getItem('user')

      if (storedToken && storedUser) {
        try {
          setToken(storedToken)
          setUser(JSON.parse(storedUser))
          
          // Verify token is still valid
          await authAPI.getProfile()
        } catch (error) {
          // Token is invalid, clear storage
          sessionStorage.removeItem('token')
          sessionStorage.removeItem('user')
          setToken(null)
          setUser(null)
        }
      }
      setIsLoading(false)
    }

    // Clear session data when tab is closed/refreshed
    const handleBeforeUnload = () => {
      sessionStorage.removeItem('token')
      sessionStorage.removeItem('user')
    }

    // Clear session data when tab becomes hidden (user switches tabs)
    const handleVisibilityChange = () => {
      if (document.hidden) {
        sessionStorage.removeItem('token')
        sessionStorage.removeItem('user')
      }
    }

    // Check auth status periodically (every 5 minutes)
    const authCheckInterval = setInterval(async () => {
      if (token && user) {
        const isValid = await checkAuthStatus()
        if (!isValid) {
          forceLogout()
        }
      }
    }, 5 * 60 * 1000) // 5 minutes

    initializeAuth()

    window.addEventListener('beforeunload', handleBeforeUnload)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      clearInterval(authCheckInterval)
    }
  }, [token, user])

  const login = async (credentials: LoginRequest) => {
    try {
      setIsLoading(true)
      const response = await authAPI.login(credentials)
      const { user: userData, token: userToken }: AuthResponse = response.data

      setUser(userData)
      setToken(userToken)
      sessionStorage.setItem('token', userToken)
      sessionStorage.setItem('user', JSON.stringify(userData))

      toast.success('Login successful!')
    } catch (error: any) {
      const message = error.response?.data?.message || 'Login failed'
      toast.error(message)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const register = async (userData: RegisterRequest) => {
    try {
      setIsLoading(true)
      const response = await authAPI.register(userData)
      const { user: newUser, token: userToken }: AuthResponse = response.data

      setUser(newUser)
      setToken(userToken)
      sessionStorage.setItem('token', userToken)
      sessionStorage.setItem('user', JSON.stringify(newUser))

      toast.success('Registration successful!')
    } catch (error: any) {
      const message = error.response?.data?.message || 'Registration failed'
      toast.error(message)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    sessionStorage.removeItem('token')
    sessionStorage.removeItem('user')
    toast.success('Logged out successfully')
  }

  const updateProfile = async (data: { first_name: string; last_name: string }) => {
    try {
      setIsLoading(true)
      const response = await authAPI.updateProfile(data)
      const updatedUser = response.data

      setUser(updatedUser)
      sessionStorage.setItem('user', JSON.stringify(updatedUser))
      toast.success('Profile updated successfully!')
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to update profile'
      toast.error(message)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const changePassword = async (data: { currentPassword: string; newPassword: string }) => {
    try {
      setIsLoading(true)
      await authAPI.changePassword(data)
      toast.success('Password changed successfully!')
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to change password'
      toast.error(message)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const checkAuthStatus = async (): Promise<boolean> => {
    if (!token) return false
    
    try {
      await authAPI.getProfile()
      return true
    } catch (error) {
      // Token is invalid, clear session
      sessionStorage.removeItem('token')
      sessionStorage.removeItem('user')
      setToken(null)
      setUser(null)
      return false
    }
  }

  const forceLogout = () => {
    setUser(null)
    setToken(null)
    sessionStorage.removeItem('token')
    sessionStorage.removeItem('user')
    toast.error('Session expired. Please login again.')
  }

  const value: AuthContextType = {
    user,
    token,
    login,
    register,
    logout,
    forceLogout,
    updateProfile,
    changePassword,
    checkAuthStatus,
    isLoading,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
