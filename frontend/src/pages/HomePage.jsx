"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useShows } from "../context/ShowsContext"
import { useAuth } from "../context/AuthContext"
import { ShowCard } from "../components/ShowCard"
import "./HomePage.css"

export function HomePage() {
  const navigate = useNavigate()
  const { shows, loading, error } = useShows()
  const { currentUser, loginAsUser, loginAsAdmin } = useAuth()
  const [showLoginMenu, setShowLoginMenu] = useState(false)

  const handleSelectShow = (showId) => {
    if (!currentUser) {
      setShowLoginMenu(true)
      return
    }
    navigate(`/booking/${showId}`)
  }

  return (
    <div className="home-page">
      <div className="hero-section">
        <h1>Book Your Tickets</h1>
        <p>Find and book tickets for your favorite shows, trips, and appointments</p>
      </div>

      <div className="container">
        <div className="toolbar">
          <h2>Available Shows</h2>
          <div className="user-info">
            {currentUser && (
              <span className="user-badge">
                {currentUser.role === "admin" ? "Admin" : "User"}: {currentUser.email}
              </span>
            )}
            {!currentUser && (
              <button className="btn-login" onClick={() => setShowLoginMenu(!showLoginMenu)}>
                Log In
              </button>
            )}
          </div>
        </div>

        {showLoginMenu && !currentUser && (
          <div className="login-menu">
            <button onClick={loginAsUser}>Login as User</button>
            <button onClick={loginAsAdmin}>Login as Admin</button>
            <button onClick={() => setShowLoginMenu(false)}>Cancel</button>
          </div>
        )}

        {loading && <p className="loading-message">Loading shows...</p>}
        {error && <p className="error-message">Error: {error}</p>}

        {shows.length === 0 && !loading && <p className="no-shows">No shows available</p>}

        <div className="shows-grid">
          {shows.map((show) => (
            <ShowCard key={show.id} show={show} onSelect={handleSelectShow} />
          ))}
        </div>
      </div>

      {currentUser?.role === "admin" && (
        <div className="admin-section">
          <button className="btn-admin" onClick={() => navigate("/admin")}>
            Admin Dashboard
          </button>
        </div>
      )}
    </div>
  )
}
