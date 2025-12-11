"use client"

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { AuthProvider } from "./context/AuthContext"
import { ShowsProvider } from "./context/ShowsContext"
import { BookingProvider } from "./context/BookingContext"
import { ErrorBoundary } from "./components/ErrorBoundary"
import { HomePage } from "./pages/HomePage"
import { BookingPage } from "./pages/BookingPage"
import { AdminPage } from "./pages/AdminPage"
import "./styles/global.css"

function AppHeader() {
  return (
    <header className="app-header">
      <div className="container">
        <h1>Ticket Booking System</h1>
      </div>
    </header>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <ShowsProvider>
            <BookingProvider>
              <AppHeader />
              <main className="main-content">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/booking/:id" element={<BookingPage />} />
                  <Route path="/admin" element={<AdminPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
            </BookingProvider>
          </ShowsProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  )
}
