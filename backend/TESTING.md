# Testing Guide

## Unit Testing

Setup Jest:

\`\`\`bash
npm install --save-dev jest supertest
\`\`\`

Example test for booking service:

\`\`\`javascript
// tests/bookingService.test.js
import { safeBookSeats, validateBookingRequest } from '../src/services/bookingService'

describe('Booking Service', () => {
  test('validateBookingRequest rejects invalid input', () => {
    const result = validateBookingRequest(null, 'user-1', 5)
    expect(result.isValid).toBe(false)
    expect(result.errors).toContain('Invalid show ID')
  })

  test('validateBookingRequest rejects seats > 10', () => {
    const result = validateBookingRequest('show-1', 'user-1', 15)
    expect(result.isValid).toBe(false)
    expect(result.errors).toContain('Cannot book more than 10 seats')
  })
})
\`\`\`

## Integration Testing

Test the full booking flow:

\`\`\`bash
# Start server
npm run dev

# In another terminal, run tests
npm run test:integration
\`\`\`

## Load Testing with Postman

1. Open POSTMAN_COLLECTION.json in Postman
2. Navigate to "Concurrency Tests" folder
3. Click "Runner"
4. Set iterations to 100
5. Run the test
6. Verify 50% success rate for show with 50 seats

## Database Testing

\`\`\`sql
-- Test: Verify no overbooking
SELECT COUNT(*) FROM bookings WHERE status = 'CONFIRMED';
-- Should equal available_seats reduction

-- Test: Verify booking expiry works
SELECT * FROM bookings WHERE status = 'FAILED' AND expires_at < NOW();

-- Test: Check for phantom bookings
SELECT SUM(seats_booked) FROM bookings WHERE status IN ('PENDING', 'CONFIRMED');
-- Should not exceed total_seats for any show
\`\`\`

## Manual Testing Checklist

- [ ] Create show as admin
- [ ] List shows (verify new show appears)
- [ ] Book seats as user
- [ ] Verify booking status is PENDING
- [ ] Confirm booking (change status to CONFIRMED)
- [ ] Book maximum seats per show
- [ ] Try to book more seats than available (should fail)
- [ ] Wait 2 minutes for booking to expire
- [ ] Verify expired booking status changed to FAILED
- [ ] Verify seats were restored
