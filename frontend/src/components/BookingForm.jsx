"use client"

import { useState } from "react"
import { useBooking } from "../context/BookingContext"
import { useAuth } from "../context/AuthContext"
import "./BookingForm.css"

export function BookingForm({ showId, onBookingComplete }) {
  const { currentUser } = useAuth()
  const { selectedSeats, bookSeats, loading, error, clearSelectedSeats } = useBooking()
  const [bookingError, setBookingError] = useState(null)

  const handleConfirmBooking = async () => {
    if (!currentUser) {
      setBookingError("Please log in to book seats")
      return
    }

    try {
      const booking = await bookSeats(showId, currentUser.id)
      setBookingError(null)
      onBookingComplete(booking)
    } catch (err) {
      setBookingError(err.message)
    }
  }

  return (
    <div className="booking-form">
      <h2>Booking Summary</h2>

      <div className="summary-section">
        <div className="summary-row">
          <span>Selected Seats:</span>
          <strong>{selectedSeats.length}</strong>
        </div>
      </div>

      {selectedSeats.length > 0 && (
        <div className="summary-section">
          <div className="summary-row">
            <span>Seat Numbers:</span>
            <span>{selectedSeats.join(", ")}</span>
          </div>
        </div>
      )}

      {error && <div className="error-message">{error}</div>}
      {bookingError && <div className="error-message">{bookingError}</div>}

      <div className="button-group">
        <button className="btn-secondary" onClick={clearSelectedSeats} disabled={loading}>
          Clear
        </button>
        <button className="btn-primary" onClick={handleConfirmBooking} disabled={selectedSeats.length === 0 || loading}>
          {loading ? "Processing..." : "Confirm Booking"}
        </button>
      </div>
    </div>
  )
}
