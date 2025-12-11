-- Insert sample shows/trips
INSERT INTO shows (name, show_type, start_time, total_seats, available_seats) VALUES
('Express Bus - Mumbai to Delhi', 'BUS', CURRENT_TIMESTAMP + INTERVAL '2 days', 40, 40),
('Maharaja Theater - Bollywood Movie', 'MOVIE', CURRENT_TIMESTAMP + INTERVAL '1 day', 100, 100),
('Dr. Smith Clinic - Appointment Booking', 'DOCTOR', CURRENT_TIMESTAMP + INTERVAL '1 day', 30, 30),
('Luxury Bus - Delhi to Bangalore', 'BUS', CURRENT_TIMESTAMP + INTERVAL '3 days', 50, 50),
('PVR Cinema - Hollywood Movie', 'MOVIE', CURRENT_TIMESTAMP + INTERVAL '2 days', 120, 120);
