"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "sonner"
import { BookingForm } from "@/components/booking-form"
import { BookingsList } from "@/components/bookings-list"
import { ShowCard } from "@/components/show-card"

interface Show {
  id: number
  name: string
  show_type: string
  start_time: string
  total_seats: number
  available_seats: number
}

interface Booking {
  id: number
  show_id: number
  user_email: string
  num_seats: number
  status: string
  created_at: string
  name: string
  show_type: string
  start_time: string
}

export default function Home() {
  const [shows, setShows] = useState<Show[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [userEmail, setUserEmail] = useState("")
  const [selectedShow, setSelectedShow] = useState<Show | null>(null)
  const [showBookingDialog, setShowBookingDialog] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  useEffect(() => {
    fetchShows()
    // Auto-refresh shows every 3 seconds
    const interval = setInterval(fetchShows, 3000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (userEmail) {
      fetchUserBookings()
      // Auto-refresh bookings every 3 seconds
      const interval = setInterval(() => fetchUserBookings(), 3000)
      return () => clearInterval(interval)
    }
  }, [userEmail])

  const fetchShows = async () => {
    try {
      const res = await fetch("/api/shows")
      const data = await res.json()
      setShows(data)
      setLoading(false)
    } catch (error) {
      console.error("Error fetching shows:", error)
      toast.error("Failed to fetch shows")
      setLoading(false)
    }
  }

  const fetchUserBookings = async () => {
    try {
      const res = await fetch(`/api/bookings?email=${encodeURIComponent(userEmail)}`)
      const data = await res.json()
      setBookings(data)
    } catch (error) {
      console.error("Error fetching bookings:", error)
    }
  }

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    if (!userEmail) {
      toast.error("Please enter your email")
      return
    }
    setIsLoggedIn(true)
    fetchUserBookings()
  }

  const handleLogout = () => {
    setIsLoggedIn(false)
    setUserEmail("")
    setBookings([])
  }

  const handleBookingSuccess = () => {
    setShowBookingDialog(false)
    setSelectedShow(null)
    setTimeout(() => {
      fetchShows()
      fetchUserBookings()
    }, 500)
  }

  if (!isLoggedIn) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-slate-800 border-slate-700">
          <div className="p-8">
            <h1 className="text-3xl font-bold text-white mb-2">Ticket Booking</h1>
            <p className="text-slate-400 mb-6">Enter your email to get started</p>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label htmlFor="email" className="text-white">
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  className="bg-slate-700 border-slate-600 text-white placeholder-slate-500"
                />
              </div>
              <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">
                Continue
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t border-slate-700">
              <p className="text-sm text-slate-400 text-center mb-4">Demo Credentials:</p>
              <div className="space-y-2 text-xs text-slate-400">
                <p>user1@example.com</p>
                <p>user2@example.com</p>
                <p>admin@example.com</p>
              </div>
            </div>
          </div>
        </Card>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-white">Ticket Booking System</h1>
            <p className="text-slate-400 mt-2">Logged in as: {userEmail}</p>
          </div>
          <div className="flex gap-4">
            <Button variant="outline" asChild>
              <a href="/admin" target="_blank" rel="noreferrer">
                Admin Dashboard
              </a>
            </Button>
            <Button onClick={handleLogout} variant="ghost">
              Logout
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="available" className="w-full">
          <TabsList className="bg-slate-800 border-b border-slate-700">
            <TabsTrigger value="available" className="text-white data-[state=active]:bg-slate-700">
              Available Shows
            </TabsTrigger>
            <TabsTrigger value="bookings" className="text-white data-[state=active]:bg-slate-700">
              My Bookings{" "}
              {bookings.length > 0 && (
                <span className="ml-2 bg-blue-600 px-2 rounded-full text-sm">{bookings.length}</span>
              )}
            </TabsTrigger>
          </TabsList>

          {/* Available Shows Tab */}
          <TabsContent value="available" className="space-y-4 mt-6">
            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
                <p className="text-slate-400 mt-4">Loading shows...</p>
              </div>
            ) : shows.length === 0 ? (
              <Card className="bg-slate-800 border-slate-700 p-8 text-center">
                <p className="text-slate-400">No shows available at the moment</p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {shows.map((show) => (
                  <ShowCard
                    key={show.id}
                    show={show}
                    onBook={() => {
                      setSelectedShow(show)
                      setShowBookingDialog(true)
                    }}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          {/* My Bookings Tab */}
          <TabsContent value="bookings" className="mt-6">
            <BookingsList bookings={bookings} onRefresh={fetchUserBookings} />
          </TabsContent>
        </Tabs>
      </div>

      {/* Booking Dialog */}
      <Dialog open={showBookingDialog} onOpenChange={setShowBookingDialog}>
        <DialogContent className="bg-slate-800 border-slate-700 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white">Book {selectedShow?.name}</DialogTitle>
          </DialogHeader>
          {selectedShow && <BookingForm show={selectedShow} userEmail={userEmail} onSuccess={handleBookingSuccess} />}
        </DialogContent>
      </Dialog>
    </main>
  )
}
