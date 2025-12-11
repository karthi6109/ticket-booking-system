"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { Spinner } from "@/components/ui/spinner"

interface Show {
  id: number
  name: string
  available_seats: number
}

interface BookingFormProps {
  show: Show
  userEmail: string
  onSuccess: () => void
}

export function BookingForm({ show, userEmail, onSuccess }: BookingFormProps) {
  const [numSeats, setNumSeats] = useState("1")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const seatsNum = Number.parseInt(numSeats)

    if (seatsNum < 1 || seatsNum > show.available_seats) {
      toast.error(`Please select between 1 and ${show.available_seats} seats`)
      return
    }

    setLoading(true)

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          show_id: show.id,
          user_email: userEmail,
          num_seats: seatsNum,
        }),
      })

      if (res.ok) {
        const booking = await res.json()
        toast.success(`Booking ${booking.status}! Booking ID: ${booking.id}`)
        setNumSeats("1")
        onSuccess()
      } else {
        const error = await res.json()
        if (res.status === 409) {
          toast.error("Not enough seats available or booking conflict. Please try again.")
        } else {
          toast.error(error.error || "Booking failed")
        }
      }
    } catch (error) {
      console.error("Error booking:", error)
      toast.error("Failed to process booking")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="seats" className="text-white">
          Number of Seats
        </Label>
        <Input
          id="seats"
          type="number"
          min="1"
          max={show.available_seats}
          value={numSeats}
          onChange={(e) => setNumSeats(e.target.value)}
          className="bg-slate-700 border-slate-600 text-white"
        />
        <p className="text-xs text-slate-400 mt-1">{show.available_seats} seats available</p>
      </div>

      <Button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700">
        {loading ? (
          <>
            <Spinner className="w-4 h-4 mr-2" />
            Processing...
          </>
        ) : (
          "Confirm Booking"
        )}
      </Button>
    </form>
  )
}
