import pool from "../db/connection.js"
import Booking from "../models/Booking.js"

/**
 * Handles safe seat booking with transaction-level concurrency control
 * Uses PostgreSQL row-level locking (FOR UPDATE) to prevent race conditions
 */
export const safeBookSeats = async (showId, userId, seatsToBook) => {
  const client = await pool.connect()

  try {
    await client.query("BEGIN ISOLATION LEVEL SERIALIZABLE")

    // Lock the show row for this transaction
    const lockQuery = `
      SELECT id, available_seats, total_seats FROM shows 
      WHERE id = $1 
      FOR UPDATE;
    `
    const lockResult = await client.query(lockQuery, [showId])

    if (lockResult.rows.length === 0) {
      await client.query("ROLLBACK")
      throw new Error("SHOW_NOT_FOUND")
    }

    const show = lockResult.rows[0]

    if (show.available_seats < seatsToBook) {
      await client.query("ROLLBACK")
      throw new Error("INSUFFICIENT_SEATS")
    }

    // Atomically update available seats
    const updateShowQuery = `
      UPDATE shows
      SET available_seats = available_seats - $1,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *;
    `
    await client.query(updateShowQuery, [seatsToBook, showId])

    // Create booking record
    const bookingId = require("uuid").v4()
    const expiresAt = new Date(Date.now() + 2 * 60 * 1000)

    const createBookingQuery = `
      INSERT INTO bookings (id, show_id, user_id, seats_booked, status, expires_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *;
    `
    const bookingResult = await client.query(createBookingQuery, [
      bookingId,
      showId,
      userId,
      seatsToBook,
      "PENDING",
      expiresAt,
    ])

    await client.query("COMMIT")

    return {
      success: true,
      booking: bookingResult.rows[0],
      message: "Booking created with SERIALIZABLE isolation",
    }
  } catch (error) {
    await client.query("ROLLBACK")
    throw error
  } finally {
    client.release()
  }
}

/**
 * Confirms a pending booking and locks in the seats
 */
export const confirmBooking = async (bookingId) => {
  const booking = await Booking.getById(bookingId)

  if (!booking) {
    throw new Error("BOOKING_NOT_FOUND")
  }

  if (booking.status !== "PENDING") {
    throw new Error("BOOKING_ALREADY_PROCESSED")
  }

  const updated = await Booking.updateStatus(bookingId, "CONFIRMED")
  return updated
}

/**
 * Handles expired bookings: marks as FAILED and restores seats
 */
export const handleExpiredBooking = async (bookingId) => {
  const client = await pool.connect()

  try {
    await client.query("BEGIN")

    const booking = await Booking.getById(bookingId)

    if (!booking || booking.status !== "PENDING") {
      await client.query("ROLLBACK")
      throw new Error("INVALID_BOOKING")
    }

    // Restore seats
    const restoreQuery = `
      UPDATE shows
      SET available_seats = available_seats + $1,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *;
    `
    await client.query(restoreQuery, [booking.seats_booked, booking.show_id])

    // Mark as failed
    const failQuery = `
      UPDATE bookings
      SET status = 'FAILED', updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *;
    `
    const failResult = await client.query(failQuery, [bookingId])

    await client.query("COMMIT")

    return failResult.rows[0]
  } catch (error) {
    await client.query("ROLLBACK")
    throw error
  } finally {
    client.release()
  }
}

/**
 * Background job to process all expired bookings
 * Should be run periodically (e.g., every 30 seconds)
 */
export const processAllExpiredBookings = async () => {
  try {
    const expiredQuery = `
      SELECT id FROM bookings
      WHERE status = 'PENDING' AND expires_at < NOW()
      LIMIT 100;
    `
    const result = await pool.query(expiredQuery)
    const expiredBookings = result.rows

    let processedCount = 0
    const errors = []

    for (const { id } of expiredBookings) {
      try {
        await handleExpiredBooking(id)
        processedCount++
      } catch (error) {
        errors.push({ bookingId: id, error: error.message })
      }
    }

    return {
      processedCount,
      errors,
      totalExpired: expiredBookings.length,
    }
  } catch (error) {
    throw new Error(`Failed to process expired bookings: ${error.message}`)
  }
}

/**
 * Gets booking details with show information
 */
export const getBookingDetails = async (bookingId) => {
  const query = `
    SELECT 
      b.id,
      b.show_id,
      b.user_id,
      b.seats_booked,
      b.status,
      b.expires_at,
      b.created_at,
      b.updated_at,
      s.name as show_name,
      s.start_time,
      s.available_seats,
      s.total_seats
    FROM bookings b
    JOIN shows s ON b.show_id = s.id
    WHERE b.id = $1;
  `
  const result = await pool.query(query, [bookingId])
  return result.rows[0]
}

/**
 * Gets all bookings for a user with show details
 */
export const getUserBookingsDetails = async (userId) => {
  const query = `
    SELECT 
      b.id,
      b.show_id,
      b.seats_booked,
      b.status,
      b.expires_at,
      b.created_at,
      s.name as show_name,
      s.start_time
    FROM bookings b
    JOIN shows s ON b.show_id = s.id
    WHERE b.user_id = $1
    ORDER BY b.created_at DESC;
  `
  const result = await pool.query(query, [userId])
  return result.rows
}

/**
 * Validates booking request data
 */
export const validateBookingRequest = (showId, userId, seatsToBook) => {
  const errors = []

  if (!showId || typeof showId !== "string") {
    errors.push("Invalid show ID")
  }

  if (!userId || typeof userId !== "string") {
    errors.push("Invalid user ID")
  }

  if (!Number.isInteger(seatsToBook) || seatsToBook <= 0) {
    errors.push("Seats to book must be a positive integer")
  }

  if (seatsToBook > 10) {
    errors.push("Cannot book more than 10 seats at a time")
  }

  return {
    isValid: errors.length === 0,
    errors,
  }
}
