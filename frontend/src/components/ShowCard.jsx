"use client"

import "./ShowCard.css"

export function ShowCard({ show, onSelect }) {
  const startTime = new Date(show.start_time).toLocaleString()
  const bookedSeats = show.total_seats - show.available_seats

  return (
    <div className="show-card">
      <div className="show-header">
        <h3>{show.name}</h3>
        <span className="show-status">{show.available_seats > 0 ? "Available" : "Full"}</span>
      </div>

      <div className="show-details">
        <div className="detail-row">
          <span className="label">Time:</span>
          <span className="value">{startTime}</span>
        </div>
        <div className="detail-row">
          <span className="label">Seats:</span>
          <span className="value">
            {show.available_seats} / {show.total_seats}
          </span>
        </div>
        <div className="detail-row">
          <span className="label">Booked:</span>
          <span className="value">{bookedSeats}</span>
        </div>
      </div>

      <button className="btn-primary" onClick={() => onSelect(show.id)} disabled={show.available_seats === 0}>
        Book Now
      </button>
    </div>
  )
}
