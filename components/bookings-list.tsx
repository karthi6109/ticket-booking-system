"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { format } from "date-fns"
import { useState } from "react"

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

interface BookingsListProps {
  bookings: Booking[]
  onRefresh: () => void
}

export function BookingsList({ bookings, onRefresh }: BookingsListProps) {
  const [cancelingId, setCancelingId] = useState<number | null>(null)

  const handleCancel = async (bookingId: number) => {
    setCancelingId(bookingId)
    try {
      const res = await fetch("/api/bookings/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ booking_id: bookingId }),
      })

      if (res.ok) {
        toast.success("Booking cancelled successfully")
        onRefresh()
      } else {
        toast.error("Failed to cancel booking")
      }
    } catch (error) {
      console.error("Error cancelling booking:", error)
      toast.error("Error cancelling booking")
    } finally {
      setCancelingId(null)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "CONFIRMED":
        return "bg-green-900 text-green-200"
      case "PENDING":
        return "bg-yellow-900 text-yellow-200"
      case "FAILED":
        return "bg-red-900 text-red-200"
      case "CANCELLED":
        return "bg-slate-700 text-slate-300"
      default:
        return "bg-slate-700 text-slate-300"
    }
  }

  if (bookings.length === 0) {
    return (
      <Card className="bg-slate-800 border-slate-700 p-8 text-center">
        <p className="text-slate-400">No bookings yet. Start by booking a show!</p>
      </Card>
    )
  }

  return (
    <Card className="bg-slate-800 border-slate-700 overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-slate-700 hover:bg-slate-700">
              <TableHead className="text-slate-200">Show Name</TableHead>
              <TableHead className="text-slate-200">Type</TableHead>
              <TableHead className="text-slate-200">Seats</TableHead>
              <TableHead className="text-slate-200">Status</TableHead>
              <TableHead className="text-slate-200">Booked On</TableHead>
              <TableHead className="text-slate-200">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {bookings.map((booking) => (
              <TableRow key={booking.id} className="border-slate-700 hover:bg-slate-700">
                <TableCell className="text-white">{booking.name}</TableCell>
                <TableCell className="text-slate-300">
                  <Badge variant="outline">{booking.show_type}</Badge>
                </TableCell>
                <TableCell className="text-white">{booking.num_seats}</TableCell>
                <TableCell>
                  <Badge className={getStatusColor(booking.status)}>{booking.status}</Badge>
                </TableCell>
                <TableCell className="text-slate-300 text-sm">
                  {format(new Date(booking.created_at), "MMM dd, HH:mm")}
                </TableCell>
                <TableCell>
                  {(booking.status === "PENDING" || booking.status === "CONFIRMED") && (
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleCancel(booking.id)}
                      disabled={cancelingId === booking.id}
                    >
                      {cancelingId === booking.id ? "Cancelling..." : "Cancel"}
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  )
}
