"use client"

import { useBooking } from "../context/BookingContext"
import "./SeatGrid.css"

export function SeatGrid({ totalSeats, availableSeats, bookedSeats = [] }) {
  const { selectedSeats, toggleSeat } = useBooking()

  const cols = 10
  const rows = Math.ceil(totalSeats / cols)
  const seats = Array.from({ length: totalSeats }, (_, i) => i + 1)

  const getRowLetter = (seatNum) => {
    const row = Math.floor((seatNum - 1) / cols)
    return String.fromCharCode(65 + row) // A, B, C, etc.
  }

  const getSeatStatus = (seatNum) => {
    if (bookedSeats.includes(seatNum)) return "booked"
    if (selectedSeats.includes(seatNum)) return "selected"
    return "available"
  }

  return (
    <div className="seat-grid-container">
      <div className="seat-grid">
        {seats.map((seatNum) => {
          const status = getSeatStatus(seatNum)
          const isDisabled = status === "booked"
          const label = `${getRowLetter(seatNum)}${seatNum % cols || cols}`

          return (
            <button
              key={seatNum}
              className={`seat seat-${status}`}
              onClick={() => toggleSeat(seatNum)}
              disabled={isDisabled}
              title={label}
              aria-label={`Seat ${label} - ${status}`}
            >
              {seatNum % cols || cols}
            </button>
          )
        })}
      </div>

      <div className="legend">
        <div className="legend-item">
          <div className="seat seat-available"></div>
          <span>Available ({availableSeats})</span>
        </div>
        <div className="legend-item">
          <div className="seat seat-selected"></div>
          <span>Selected ({selectedSeats.length})</span>
        </div>
        <div className="legend-item">
          <div className="seat seat-booked"></div>
          <span>Booked ({totalSeats - availableSeats})</span>
        </div>
      </div>
    </div>
  )
}
