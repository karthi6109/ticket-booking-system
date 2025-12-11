# Ticket Booking System - Backend API

## Overview

A transaction-safe backend API built with Express.js and PostgreSQL that handles ticket booking with concurrency protection to prevent overbooking.

## Tech Stack

- **Runtime**: Node.js (18+)
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Hosting**: Render or Railway

## Features

- Admin creation of shows/trips/doctor slots
- User seat booking with concurrency control
- Booking status tracking (PENDING, CONFIRMED, FAILED)
- Automatic expiry of pending bookings after 2 minutes
- Row-level locking for transaction safety

## Installation

### Prerequisites

- Node.js 18+
- PostgreSQL 12+

### Setup

1. Clone the repository
2. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`

3. Create a `.env` file based on `.env.example`
4. Run database migrations:
   \`\`\`bash
   npm run migrate
   \`\`\`

5. Start the server:
   \`\`\`bash
   npm run dev
   \`\`\`

## Environment Variables

| Variable | Description |
|----------|-------------|
| DATABASE_URL | PostgreSQL connection string |
| PORT | Server port (default: 5000) |
| NODE_ENV | Environment (development/production) |

## API Endpoints

### Shows

- `POST /api/shows` - Create a new show (Admin)
  \`\`\`json
  {
    "name": "Concert A",
    "startTime": "2024-01-15T18:00:00Z",
    "totalSeats": 100
  }
  \`\`\`

- `GET /api/shows` - Get all upcoming shows
- `GET /api/shows/:id` - Get show details

### Bookings

- `POST /api/bookings/book` - Book seats (User)
  \`\`\`json
  {
    "showId": "uuid",
    "userId": "uuid",
    "seatsToBook": 2
  }
  \`\`\`

- `GET /api/bookings/:bookingId` - Get booking status
- `PATCH /api/bookings/:bookingId/confirm` - Confirm booking
- `GET /api/bookings/user/:userId` - Get user's bookings
- `POST /api/bookings/process-expired` - Process expired bookings (Background job)

## Database Schema

### shows table
- id (UUID) - Primary key
- name (VARCHAR) - Show name
- start_time (TIMESTAMP) - Show start time
- total_seats (INT) - Total available seats
- available_seats (INT) - Remaining seats
- created_at, updated_at (TIMESTAMP)

### bookings table
- id (UUID) - Primary key
- show_id (UUID) - Foreign key to shows
- user_id (UUID) - User identifier
- seats_booked (INT) - Number of seats booked
- status (VARCHAR) - PENDING, CONFIRMED, or FAILED
- expires_at (TIMESTAMP) - Booking expiry time
- created_at, updated_at (TIMESTAMP)

## Concurrency Control

The system uses **PostgreSQL row-level locking (FOR UPDATE)** to ensure transaction safety:

1. Transaction begins
2. Row is locked with SELECT...FOR UPDATE
3. Availability is checked
4. Seats are atomically decremented
5. Booking record is created
6. Transaction commits

This prevents race conditions and overbooking.

## Deployment

### Render

1. Connect your GitHub repository to Render
2. Set environment variables (DATABASE_URL, etc.)
3. Set build command: \`npm install\`
4. Set start command: \`npm start\`
5. Deploy!

### Railway

1. Connect GitHub repository
2. Add PostgreSQL plugin
3. Set environment variables
4. Deploy automatically


## Testing with Postman

Import the provided Postman collection to test all endpoints.

## License

MIT
