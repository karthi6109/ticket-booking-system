"use client"

import { createContext, useState, useContext, useEffect } from "react"

const ShowsContext = createContext()

export function ShowsProvider({ children }) {
  const [shows, setShows] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api"

  const fetchShows = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`${API_URL}/shows`)
      if (!response.ok) throw new Error("Failed to fetch shows")
      const data = await response.json()
      setShows(data)
    } catch (err) {
      setError(err.message)
      console.error("Error fetching shows:", err)
    } finally {
      setLoading(false)
    }
  }

  const createShow = async (name, startTime, totalSeats) => {
    setError(null)
    try {
      const response = await fetch(`${API_URL}/shows`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          startTime: new Date(startTime).toISOString(),
          totalSeats: Number.parseInt(totalSeats),
        }),
      })
      if (!response.ok) throw new Error("Failed to create show")
      const newShow = await response.json()
      setShows([...shows, newShow])
      return newShow
    } catch (err) {
      setError(err.message)
      console.error("Error creating show:", err)
      throw err
    }
  }

  useEffect(() => {
    fetchShows()
  }, [])

  return (
    <ShowsContext.Provider value={{ shows, loading, error, fetchShows, createShow }}>{children}</ShowsContext.Provider>
  )
}

export function useShows() {
  const context = useContext(ShowsContext)
  if (!context) {
    throw new Error("useShows must be used within ShowsProvider")
  }
  return context
}
