"use client"

import { createContext, useState, useContext } from "react"

const BookingContext = createContext()

export function BookingProvider({ children }) {
  const [selectedSeats, setSelectedSeats] = useState([])
  const [currentBooking, setCurrentBooking] = useState(null)
  const [bookingHistory, setBookingHistory] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api"

  const toggleSeat = (seatNumber) => {
    setSelectedSeats((prev) =>
      prev.includes(seatNumber) ? prev.filter((s) => s !== seatNumber) : [...prev, seatNumber],
    )
  }

  const clearSelectedSeats = () => {
    setSelectedSeats([])
  }

  const bookSeats = async (showId, userId) => {
    if (selectedSeats.length === 0) {
      setError("Please select at least one seat")
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`${API_URL}/bookings/book`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          showId,
          userId,
          seatsToBook: selectedSeats.length,
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || "Booking failed")
      }

      const booking = await response.json()
      setCurrentBooking(booking.data)
      setBookingHistory([...bookingHistory, booking.data])
      setSelectedSeats([])
      return booking.data
    } catch (err) {
      setError(err.message)
      console.error("Booking error:", err)
      throw err
    } finally {
      setLoading(false)
    }
  }

  const getBookingStatus = async (bookingId) => {
    try {
      const response = await fetch(`${API_URL}/bookings/${bookingId}`)
      if (!response.ok) throw new Error("Failed to fetch booking status")
      const booking = await response.json()
      return booking
    } catch (err) {
      console.error("Error fetching booking status:", err)
      throw err
    }
  }

  const confirmBooking = async (bookingId) => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`${API_URL}/bookings/${bookingId}/confirm`, {
        method: "PATCH",
      })

      if (!response.ok) throw new Error("Failed to confirm booking")
      const confirmed = await response.json()
      setCurrentBooking(confirmed.data)
      return confirmed.data
    } catch (err) {
      setError(err.message)
      console.error("Confirmation error:", err)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return (
    <BookingContext.Provider
      value={{
        selectedSeats,
        currentBooking,
        bookingHistory,
        loading,
        error,
        toggleSeat,
        clearSelectedSeats,
        bookSeats,
        getBookingStatus,
        confirmBooking,
      }}
    >
      {children}
    </BookingContext.Provider>
  )
}

export function useBooking() {
  const context = useContext(BookingContext)
  if (!context) {
    throw new Error("useBooking must be used within BookingProvider")
  }
  return context
}
