"use client"

import { createContext, useState, useContext } from "react"

const AuthContext = createContext()

export function AuthProvider({ children }) {
  // Mock auth - in production, integrate with real auth system
  const [currentUser, setCurrentUser] = useState({
    id: `user-${Date.now()}`,
    role: "user", // "user" or "admin"
    email: "demo@example.com",
  })

  const loginAsAdmin = () => {
    setCurrentUser({
      id: `admin-${Date.now()}`,
      role: "admin",
      email: "admin@example.com",
    })
  }

  const loginAsUser = () => {
    setCurrentUser({
      id: `user-${Date.now()}`,
      role: "user",
      email: "user@example.com",
    })
  }

  const logout = () => {
    setCurrentUser(null)
  }

  return (
    <AuthContext.Provider value={{ currentUser, loginAsAdmin, loginAsUser, logout }}>{children}</AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider")
  }
  return context
}
