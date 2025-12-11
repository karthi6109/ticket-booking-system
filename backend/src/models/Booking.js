import { v4 as uuidv4 } from "uuid"
import pool from "../db/connection.js"

class Booking {
  static async create(showId, userId, seatsBooked) {
    const id = uuidv4()
    const expiresAt = new Date(Date.now() + 2 * 60 * 1000) // 2 minutes from now

    const query = `
      INSERT INTO bookings (id, show_id, user_id, seats_booked, status, expires_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *;
    `
    const result = await pool.query(query, [id, showId, userId, seatsBooked, "PENDING", expiresAt])
    return result.rows[0]
  }

  static async getById(id) {
    const query = `
      SELECT * FROM bookings WHERE id = $1;
    `
    const result = await pool.query(query, [id])
    return result.rows[0]
  }

  static async updateStatus(id, status) {
    const query = `
      UPDATE bookings
      SET status = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *;
    `
    const result = await pool.query(query, [status, id])
    return result.rows[0]
  }

  static async getExpiredBookings() {
    const query = `
      SELECT * FROM bookings
      WHERE status = 'PENDING' AND expires_at < NOW();
    `
    const result = await pool.query(query)
    return result.rows
  }

  static async getByUserId(userId) {
    const query = `
      SELECT * FROM bookings WHERE user_id = $1 ORDER BY created_at DESC;
    `
    const result = await pool.query(query, [userId])
    return result.rows
  }
}

export default Booking
