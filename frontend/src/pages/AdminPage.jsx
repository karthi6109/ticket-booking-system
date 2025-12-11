"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useShows } from "../context/ShowsContext"
import { useAuth } from "../context/AuthContext"
import "./AdminPage.css"

export function AdminPage() {
  const navigate = useNavigate()
  const { createShow, shows, error: showError } = useShows()
  const { currentUser, logout } = useAuth()
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    startTime: "",
    totalSeats: "",
  })
  const [submitError, setSubmitError] = useState(null)
  const [submitSuccess, setSubmitSuccess] = useState(false)

  if (!currentUser || currentUser.role !== "admin") {
    return (
      <div className="admin-page">
        <div className="container">
          <div className="error-box">
            <h2>Access Denied</h2>
            <p>Only administrators can access this page</p>
            <button className="btn-primary" onClick={() => navigate("/")}>
              Back to Home
            </button>
          </div>
        </div>
      </div>
    )
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError(null)
    setSubmitSuccess(false)

    if (!formData.name || !formData.startTime || !formData.totalSeats) {
      setSubmitError("All fields are required")
      return
    }

    try {
      await createShow(formData.name, formData.startTime, formData.totalSeats)
      setSubmitSuccess(true)
      setFormData({ name: "", startTime: "", totalSeats: "" })
      setShowForm(false)
      setTimeout(() => setSubmitSuccess(false), 3000)
    } catch (error) {
      setSubmitError(error.message)
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1>Admin Dashboard</h1>
        <button className="btn-logout" onClick={() => logout()}>
          Logout
        </button>
      </div>

      <div className="container">
        <div className="admin-toolbar">
          <h2>Create New Show</h2>
          <button className="btn-create" onClick={() => setShowForm(!showForm)}>
            {showForm ? "Cancel" : "New Show"}
          </button>
        </div>

        {showForm && (
          <div className="form-card">
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Show Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g., Concert A, Flight to NYC"
                  required
                />
              </div>

              <div className="form-group">
                <label>Start Time</label>
                <input
                  type="datetime-local"
                  name="startTime"
                  value={formData.startTime}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Total Seats</label>
                <input
                  type="number"
                  name="totalSeats"
                  value={formData.totalSeats}
                  onChange={handleInputChange}
                  placeholder="e.g., 100"
                  min="1"
                  required
                />
              </div>

              {submitError && <p className="error-message">{submitError}</p>}
              {submitSuccess && <p className="success-message">Show created successfully!</p>}

              <button type="submit" className="btn-submit">
                Create Show
              </button>
            </form>
          </div>
        )}

        <h2 style={{ marginTop: "2rem" }}>All Shows ({shows.length})</h2>
        <div className="shows-table">
          {shows.length === 0 ? (
            <p>No shows created yet</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Start Time</th>
                  <th>Available Seats</th>
                  <th>Total Seats</th>
                  <th>Booked %</th>
                </tr>
              </thead>
              <tbody>
                {shows.map((show) => {
                  const bookedPercent = Math.round(((show.total_seats - show.available_seats) / show.total_seats) * 100)
                  return (
                    <tr key={show.id}>
                      <td>{show.name}</td>
                      <td>{new Date(show.start_time).toLocaleString()}</td>
                      <td>{show.available_seats}</td>
                      <td>{show.total_seats}</td>
                      <td>
                        <div className="progress-bar">
                          <div className="progress-fill" style={{ width: `${bookedPercent}%` }}></div>
                          <span>{bookedPercent}%</span>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>

        {showError && <p className="error-message">{showError}</p>}

        <button className="btn-back" onClick={() => navigate("/")} style={{ marginTop: "2rem" }}>
          ← Back to Home
        </button>
      </div>
    </div>
  )
}
