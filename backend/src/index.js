import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import showRoutes from "./routes/shows.js"
import bookingRoutes from "./routes/bookings.js"
import { startExpiryWorker } from "./workers/expiryWorker.js"

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors())
app.use(express.json())

app.use("/api/shows", showRoutes)
app.use("/api/bookings", bookingRoutes)

app.get("/health", (req, res) => {
  res.json({ status: "Server is running" })
})

// Start the expiry worker to process expired bookings every 30 seconds
startExpiryWorker(30000)

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
  console.log(`Environment: ${process.env.NODE_ENV || "development"}`)
})
