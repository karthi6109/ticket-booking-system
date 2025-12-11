"use client"

import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useShows } from "../context/ShowsContext"
import { useBooking } from "../context/BookingContext"
import { useAuth } from "../context/AuthContext"
import { SeatGrid } from "../components/SeatGrid"
import { BookingForm } from "../components/BookingForm"
import "./BookingPage.css"

export function BookingPage() {
  const { id: showId } = useParams()
  const navigate = useNavigate()
  const { shows } = useShows()
  const { currentBooking, clearSelectedSeats } = useBooking()
  const { currentUser } = useAuth()
  const [show, setShow] = useState(null)
  const [bookingComplete, setBookingComplete] = useState(false)

  useEffect(() => {
    const selectedShow = shows.find((s) => s.id === showId)
    setShow(selectedShow)
    clearSelectedSeats()
  }, [showId, shows])

  if (!currentUser) {
    return (
      <div className="booking-page">
        <div className="container">
          <div className="error-box">
            <h2>Authentication Required</h2>
            <p>Please log in to book tickets</p>
            <button className="btn-primary" onClick={() => navigate("/")}>
              Back to Home
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!show) {
    return (
      <div className="booking-page">
        <div className="container">
          <p>Loading show details...</p>
        </div>
      </div>
    )
  }

  if (bookingComplete && currentBooking) {
    return (
      <div className="booking-page">
        <div className="container">
          <div className="success-box">
            <h2>Booking Successful!</h2>
            <div className="booking-details">
              <div className="detail-row">
                <span className="label">Booking ID:</span>
                <span className="value">{currentBooking.id}</span>
              </div>
              <div className="detail-row">
                <span className="label">Status:</span>
                <span className="value">{currentBooking.status}</span>
              </div>
              <div className="detail-row">
                <span className="label">Seats Booked:</span>
                <span className="value">{currentBooking.seats_booked}</span>
              </div>
              <div className="detail-row">
                <span className="label">Expires At:</span>
                <span className="value">{new Date(currentBooking.expires_at).toLocaleString()}</span>
              </div>
            </div>

            <p className="note">
              <strong>Note:</strong> Your booking is PENDING. You have 2 minutes to confirm it before it expires.
            </p>

            <div className="button-group">
              <button className="btn-primary" onClick={() => navigate("/")}>
                Back to Home
              </button>
              <button className="btn-secondary" onClick={() => navigate(`/booking-status/${currentBooking.id}`)}>
                View Booking Status
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="booking-page">
      <div className="container">
        <button className="btn-back" onClick={() => navigate("/")}>
          ← Back to Shows
        </button>

        <h1>{show.name}</h1>
        <p className="show-time">{new Date(show.start_time).toLocaleString()}</p>

        <div className="booking-layout">
          <div className="seat-section">
            <h2>Select Your Seats</h2>
            <SeatGrid totalSeats={show.total_seats} availableSeats={show.available_seats} />
          </div>

          <div className="form-section">
            <BookingForm showId={show.id} onBookingComplete={() => setBookingComplete(true)} />
          </div>
        </div>
      </div>
    </div>
  )
}
