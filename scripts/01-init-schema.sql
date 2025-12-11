-- Create Shows/Trips table
CREATE TABLE IF NOT EXISTS shows (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  show_type VARCHAR(50) NOT NULL, -- 'BUS', 'MOVIE', 'DOCTOR'
  start_time TIMESTAMP NOT NULL,
  total_seats INTEGER NOT NULL,
  available_seats INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id SERIAL PRIMARY KEY,
  show_id INTEGER NOT NULL REFERENCES shows(id),
  user_email VARCHAR(255) NOT NULL,
  num_seats INTEGER NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'PENDING', -- PENDING, CONFIRMED, FAILED
  booked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Seat Locks table for concurrency control
CREATE TABLE IF NOT EXISTS seat_locks (
  id SERIAL PRIMARY KEY,
  show_id INTEGER NOT NULL REFERENCES shows(id),
  booking_id INTEGER NOT NULL REFERENCES bookings(id),
  seat_number INTEGER NOT NULL,
  locked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(show_id, seat_number)
);

-- Create indexes for better query performance
CREATE INDEX idx_shows_start_time ON shows(start_time);
CREATE INDEX idx_bookings_show_id ON bookings(show_id);
CREATE INDEX idx_bookings_user_email ON bookings(user_email);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_seat_locks_show_id ON seat_locks(show_id);
