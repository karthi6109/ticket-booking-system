import { neon } from "@neondatabase/serverless"
import { NextResponse } from "next/server"

const sql = neon(process.env.DATABASE_URL!)

// Cleanup expired PENDING bookings (runs periodically or on demand)
export async function POST() {
  try {
    // Find expired PENDING bookings
    const expiredBookings = await sql`
      SELECT id, show_id, num_seats FROM bookings 
      WHERE status = 'PENDING' AND expires_at < CURRENT_TIMESTAMP
    `

    for (const booking of expiredBookings) {
      // Mark as FAILED
      await sql`
        UPDATE bookings SET status = 'FAILED', updated_at = CURRENT_TIMESTAMP
        WHERE id = ${booking.id}
      `

      // Release seats back to available pool
      await sql`
        UPDATE shows SET available_seats = available_seats + ${booking.num_seats}
        WHERE id = ${booking.show_id}
      `
    }

    return NextResponse.json({
      message: "Cleanup completed",
      expiredBookingsCount: expiredBookings.length,
    })
  } catch (error) {
    console.error("Error during cleanup:", error)
    return NextResponse.json({ error: "Failed to cleanup bookings" }, { status: 500 })
  }
}
