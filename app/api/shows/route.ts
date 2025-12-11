import { neon } from "@neondatabase/serverless"
import { NextResponse } from "next/server"

const sql = neon(process.env.DATABASE_URL!)

export async function GET() {
  try {
    const shows = await sql`
      SELECT id, name, show_type, start_time, total_seats, available_seats 
      FROM shows 
      WHERE start_time > CURRENT_TIMESTAMP
      ORDER BY start_time ASC
    `

    return NextResponse.json(shows || [])
  } catch (error) {
    console.error("Error fetching shows:", error)
    return NextResponse.json([], { status: 200 })
  }
}

export async function POST(request: Request) {
  try {
    const { name, show_type, start_time, total_seats } = await request.json()

    if (!name || !show_type || !start_time || !total_seats) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const result = await sql`
      INSERT INTO shows (name, show_type, start_time, total_seats, available_seats)
      VALUES (${name}, ${show_type}, ${start_time}, ${total_seats}, ${total_seats})
      RETURNING *
    `

    return NextResponse.json(result[0], { status: 201 })
  } catch (error) {
    console.error("Error creating show:", error)
    return NextResponse.json({ error: "Failed to create show" }, { status: 500 })
  }
}
