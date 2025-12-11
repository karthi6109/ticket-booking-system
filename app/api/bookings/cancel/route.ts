import { neon } from "@neondatabase/serverless"
import { NextResponse } from "next/server"

const sql = neon(process.env.DATABASE_URL!)

// Cancel a booking and release seats
export async function POST(request: Request) {
  try {
    const { booking_id } = await request.json()

    if (!booking_id) {
      return NextResponse.json({ error: "Booking ID required" }, { status: 400 })
    }

    const booking = await sql`
      SELECT * FROM bookings WHERE id = ${booking_id}
    `

    if (!booking.length) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 })
    }

    const { show_id, num_seats, status } = booking[0]

    // Only allow cancellation of PENDING or CONFIRMED bookings
    if (status === "FAILED" || status === "CANCELLED") {
      return NextResponse.json({ error: "Cannot cancel this booking" }, { status: 400 })
    }

    // Update booking status
    await sql`
      UPDATE bookings SET status = 'CANCELLED', updated_at = CURRENT_TIMESTAMP
      WHERE id = ${booking_id}
    `

    // Release seats back to available pool
    await sql`
      UPDATE shows SET available_seats = available_seats + ${num_seats}
      WHERE id = ${show_id}
    `

    const updatedBooking = await sql`
      SELECT * FROM bookings WHERE id = ${booking_id}
    `

    return NextResponse.json(updatedBooking[0])
  } catch (error) {
    console.error("Error cancelling booking:", error)
    return NextResponse.json({ error: "Failed to cancel booking" }, { status: 500 })
  }
}
