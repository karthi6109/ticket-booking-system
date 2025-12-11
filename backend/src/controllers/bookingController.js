import {
  safeBookSeats,
  confirmBooking as confirmBookingService,
  getBookingDetails,
  getUserBookingsDetails,
  validateBookingRequest,
  processAllExpiredBookings,
} from "../services/bookingService.js"
import { handleBookingError } from "../middleware/errorHandler.js"

export const bookSeats = async (req, res) => {
  try {
    const { showId, userId, seatsToBook } = req.body

    // Validate input
    const validation = validateBookingRequest(showId, userId, seatsToBook)
    if (!validation.isValid) {
      return res.status(400).json({ errors: validation.errors })
    }

    // Perform safe booking with transaction
    const result = await safeBookSeats(showId, userId, seatsToBook)

    res.status(201).json({
      success: true,
      data: result.booking,
      message: "Booking created successfully",
    })
  } catch (error) {
    const { statusCode, message } = handleBookingError(error)
    res.status(statusCode).json({ error: message })
  }
}

export const getBookingStatus = async (req, res) => {
  try {
    const { bookingId } = req.params
    const booking = await getBookingDetails(bookingId)

    if (!booking) {
      return res.status(404).json({ error: "Booking not found" })
    }

    res.json(booking)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const confirmBooking = async (req, res) => {
  try {
    const { bookingId } = req.params
    const booking = await confirmBookingService(bookingId)

    res.json({
      success: true,
      data: booking,
      message: "Booking confirmed",
    })
  } catch (error) {
    const { statusCode, message } = handleBookingError(error)
    res.status(statusCode).json({ error: message })
  }
}

export const getUserBookings = async (req, res) => {
  try {
    const { userId } = req.params
    const bookings = await getUserBookingsDetails(userId)

    res.json({
      success: true,
      data: bookings,
      count: bookings.length,
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const triggerExpiryProcessing = async (req, res) => {
  try {
    const result = await processAllExpiredBookings()

    res.json({
      success: true,
      data: result,
      message: `Processed ${result.processedCount} expired bookings`,
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export { processAllExpiredBookings }
