import express from "express"
import {
  bookSeats,
  getBookingStatus,
  confirmBooking,
  getUserBookings,
  processExpiredBookings,
} from "../controllers/bookingController.js"

const router = express.Router()

router.post("/book", bookSeats)
router.get("/:bookingId", getBookingStatus)
router.patch("/:bookingId/confirm", confirmBooking)
router.get("/user/:userId", getUserBookings)
router.post("/process-expired", processExpiredBookings)

export default router
