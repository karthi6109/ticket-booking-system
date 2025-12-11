import { processAllExpiredBookings } from "../services/bookingService.js"

/**
 * Background worker that processes expired bookings
 * Run this as a separate process or scheduled job
 */
export const startExpiryWorker = (intervalMs = 30000) => {
  console.log(`Starting expiry worker with ${intervalMs}ms interval`)

  setInterval(async () => {
    try {
      const result = await processAllExpiredBookings()
      if (result.processedCount > 0) {
        console.log(`Processed ${result.processedCount} expired bookings`)
      }
      if (result.errors.length > 0) {
        console.error("Errors during processing:", result.errors)
      }
    } catch (error) {
      console.error("Expiry worker error:", error)
    }
  }, intervalMs)
}
