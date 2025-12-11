export const handleBookingError = (error) => {
  const errorMap = {
    SHOW_NOT_FOUND: {
      statusCode: 404,
      message: "Show not found",
    },
    INSUFFICIENT_SEATS: {
      statusCode: 409,
      message: "Insufficient seats available for this booking",
    },
    BOOKING_NOT_FOUND: {
      statusCode: 404,
      message: "Booking not found",
    },
    BOOKING_ALREADY_PROCESSED: {
      statusCode: 400,
      message: "Booking has already been processed",
    },
    INVALID_BOOKING: {
      statusCode: 400,
      message: "Invalid booking status for this operation",
    },
  }

  const mappedError = errorMap[error.message] || {
    statusCode: 500,
    message: "An unexpected error occurred",
  }

  return mappedError
}

export const errorHandlerMiddleware = (err, req, res, next) => {
  console.error("Error:", err)

  const { statusCode, message } = handleBookingError(err)

  res.status(statusCode).json({
    error: message,
    timestamp: new Date().toISOString(),
  })
}
