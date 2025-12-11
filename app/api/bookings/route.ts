import { neon } from "@neondatabase/serverless"
import { NextResponse } from "next/server"

const sql = neon(process.env.DATABASE_URL!)

// Get user's bookings
export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const userEmail = url.searchParams.get("email")

    if (!userEmail) {
      return NextResponse.json({ error: "Email parameter required" }, { status: 400 })
    }

    const bookings = await sql`
      SELECT b.*, s.name, s.show_type, s.start_time 
      FROM bookings b
      JOIN shows s ON b.show_id = s.id
      WHERE b.user_email = ${userEmail}
      ORDER BY b.created_at DESC
    `

    return NextResponse.json(bookings || [])
  } catch (error) {
    console.error("Error fetching bookings:", error)
    return NextResponse.json([], { status: 200 })
  }
}

// Create a new booking with concurrency control
export async function POST(request: Request) {
  try {
    const { show_id, user_email, num_seats } = await request.json()

    if (!show_id || !user_email || !num_seats) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Get current available seats with locking
    const showData = await sql`
      SELECT id, available_seats FROM shows WHERE id = ${show_id} FOR UPDATE
    `

    if (!showData.length || showData[0].available_seats < num_seats) {
      return NextResponse.json({ error: "Not enough seats available" }, { status: 409 })
    }

    // Create booking with PENDING status
    const expiryTime = new Date(Date.now() + 2 * 60 * 1000) // 2 minutes from now
    const bookingResult = await sql`
      INSERT INTO bookings (show_id, user_email, num_seats, status, expires_at)
      VALUES (${show_id}, ${user_email}, ${num_seats}, 'PENDING', ${expiryTime.toISOString()})
      RETURNING *
    `

    const booking_id = bookingResult[0].id

    try {
      // Update available seats
      await sql`
        UPDATE shows SET available_seats = available_seats - ${num_seats}
        WHERE id = ${show_id}
      `

      // Mark booking as CONFIRMED
      await sql`
        UPDATE bookings SET status = 'CONFIRMED', updated_at = CURRENT_TIMESTAMP
        WHERE id = ${booking_id}
      `

      // Fetch and return confirmed booking
      const confirmedBooking = await sql`
        SELECT * FROM bookings WHERE id = ${booking_id}
      `

      return NextResponse.json(confirmedBooking[0], { status: 201 })
    } catch (error) {
      // Mark booking as FAILED
      await sql`
        UPDATE bookings SET status = 'FAILED', updated_at = CURRENT_TIMESTAMP
        WHERE id = ${booking_id}
      `

      return NextResponse.json({ error: "Booking failed due to concurrent requests" }, { status: 409 })
    }
  } catch (error) {
    console.error("Error creating booking:", error)
    return NextResponse.json({ error: "Failed to create booking" }, { status: 500 })
  }
}
