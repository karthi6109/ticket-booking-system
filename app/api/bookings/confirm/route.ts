import { neon } from "@neondatabase/serverless"
import { NextResponse } from "next/server"

const sql = neon(process.env.DATABASE_URL!)

// Confirm a pending booking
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

    if (booking[0].status !== "PENDING") {
      return NextResponse.json({ error: "Booking is not in PENDING status" }, { status: 400 })
    }

    // Update booking status
    const updatedBooking = await sql`
      UPDATE bookings SET status = 'CONFIRMED', updated_at = CURRENT_TIMESTAMP
      WHERE id = ${booking_id}
      RETURNING *
    `

    return NextResponse.json(updatedBooking[0])
  } catch (error) {
    console.error("Error confirming booking:", error)
    return NextResponse.json({ error: "Failed to confirm booking" }, { status: 500 })
  }
}
