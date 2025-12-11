import { v4 as uuidv4 } from "uuid"
import pool from "../db/connection.js"

class Show {
  static async create(name, startTime, totalSeats) {
    const id = uuidv4()
    const query = `
      INSERT INTO shows (id, name, start_time, total_seats, available_seats)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *;
    `
    const result = await pool.query(query, [id, name, startTime, totalSeats, totalSeats])
    return result.rows[0]
  }

  static async getAll() {
    const query = `
      SELECT * FROM shows
      WHERE start_time > NOW()
      ORDER BY start_time ASC;
    `
    const result = await pool.query(query)
    return result.rows
  }

  static async getById(id) {
    const query = `
      SELECT * FROM shows WHERE id = $1;
    `
    const result = await pool.query(query, [id])
    return result.rows[0]
  }

  static async updateAvailableSeats(id, seatsToDeduct) {
    const query = `
      UPDATE shows
      SET available_seats = available_seats - $1,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $2 AND available_seats >= $1
      RETURNING *;
    `
    const result = await pool.query(query, [seatsToDeduct, id])
    return result.rows[0]
  }
}

export default Show
