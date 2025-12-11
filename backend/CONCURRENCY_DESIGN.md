# Ticket Booking System - Concurrency Control Architecture

## Overview

This document explains how the ticket booking system prevents overbooking and handles concurrent requests safely using PostgreSQL transactions.

## The Race Condition Problem

Without proper concurrency control, two concurrent booking requests could both see the same available seats and book them, resulting in overbooking:

\`\`\`
Time | Thread 1 | Thread 2 | Available Seats
-----|----------|----------|------------------
T1   | Check: 2 seats available | | 2
T2   | | Check: 2 seats available | 2
T3   | Book 2 seats | | 0
T4   | | Book 2 seats | -2 (OVERBOOKING!)
\`\`\`

## Solution: PostgreSQL SERIALIZABLE Transactions + Row-Level Locking

### Transaction Flow

\`\`\`
START TRANSACTION ISOLATION LEVEL SERIALIZABLE
  |
  ├─> SELECT shows.* WHERE id=X FOR UPDATE
  |   (Lock acquired - blocks other transactions)
  |
  ├─> CHECK: available_seats >= requested_seats
  |   If false → ROLLBACK and return error
  |
  ├─> UPDATE shows SET available_seats = available_seats - X
  |   (Atomic update within locked transaction)
  |
  ├─> INSERT INTO bookings (...)
  |   (Create booking record)
  |
  └─> COMMIT
      (Lock released, changes persisted)
\`\`\`

### How It Works

1. **FOR UPDATE Lock**: The `SELECT...FOR UPDATE` statement locks the show row exclusively
   - Only one transaction can hold the lock at a time
   - Other transactions wait (or error, depending on wait policy)
   - Prevents dirty reads and lost updates

2. **SERIALIZABLE Isolation**: Ensures the transaction sees a consistent snapshot
   - No phantom reads (new rows won't appear mid-transaction)
   - Protects against all isolation anomalies

3. **Atomic Decrement**: The seat count decrement is a single operation
   - Cannot be interleaved with other updates
   - Database guarantees correctness

### Corrected Timeline with Locking

\`\`\`
Time | Thread 1 | Thread 2 | Available Seats | Lock Status
-----|----------|----------|-----------------|----------------
T1   | BEGIN + LOCK | | 2 | Locked by T1
T2   | Check: 2 >= 2 ✓ | WAITING for lock... | 2 | Locked by T1
T3   | UPDATE seats → 0 | WAITING for lock... | 0 | Locked by T1
T4   | COMMIT (unlock) | | 0 | Free
T5   | | BEGIN + LOCK | 0 | Locked by T2
T6   | | Check: 0 >= 2 ✗ | 0 | Locked by T2
T7   | | ROLLBACK | 0 | Free
     | | Return error | 0 | (Overbooking prevented!)
\`\`\`

## Alternative Concurrency Methods

### 1. Advisory Locks (PostgreSQL Specific)

Uses lightweight locks managed by application:

\`\`\`sql
SELECT pg_advisory_lock(show_id);
-- Perform booking logic
SELECT pg_advisory_unlock(show_id);
\`\`\`

**Pros**: Lighter weight, explicit control
**Cons**: Manual management, error-prone if locks aren't released

### 2. Optimistic Locking

Uses version numbers to detect conflicts:

\`\`\`sql
UPDATE shows 
SET available_seats = available_seats - 2, version = version + 1
WHERE id = X AND version = @current_version
\`\`\`

**Pros**: Better for read-heavy workloads
**Cons**: Retry logic needed, client-side complexity

### 3. Queue-Based System

Requests queued and processed sequentially:

**Pros**: Guaranteed ordering, fair access
**Cons**: Higher latency, needs message queue infrastructure (Redis, RabbitMQ)

## Why We Chose FOR UPDATE + SERIALIZABLE

| Feature | FOR UPDATE | Advisory | Optimistic | Queue |
|---------|-----------|----------|-----------|-------|
| Safety | ✅ Strong | ✅ Strong | ✅ Good | ✅ Strong |
| Latency | ✅ Low | ✅ Low | ⚠ Variable | ❌ High |
| Simplicity | ✅ Simple | ⚠ Complex | ⚠ Complex | ❌ Very Complex |
| Scalability | ⚠ Limited | ⚠ Limited | ✅ Good | ⚠ Fair |
| PostgreSQL | ✅ Native | ✅ Native | ✅ Native | ⚠ Needs Redis |

## Booking Expiry Implementation

Pending bookings automatically expire after 2 minutes:

\`\`\`
INSERT INTO bookings (...)
VALUES (..., expires_at = NOW() + INTERVAL '2 minutes', ...)
\`\`\`

### Expiry Worker

Runs every 30 seconds and:

1. Queries for expired PENDING bookings
2. For each expired booking:
   - Restore seats to the show
   - Mark booking as FAILED
3. Logs results

\`\`\`sql
SELECT * FROM bookings
WHERE status = 'PENDING' AND expires_at < NOW()
LIMIT 100;
\`\`\`

This ensures seats aren't locked indefinitely.

## Performance Considerations

### Lock Duration

The lock is held for the minimal duration:
- Lock acquired on SELECT
- Seats updated
- Booking created
- Lock released on COMMIT

Total time: ~5-10ms in normal conditions

### Deadlock Prevention

To avoid deadlocks:
- Always lock resources in the same order
- Keep transactions short
- Set appropriate transaction timeouts

### Connection Pooling

Recommended settings for 100+ concurrent users:
- Min pool size: 10
- Max pool size: 20
- Idle connection timeout: 30s

## Monitoring & Debugging

### Check Active Locks

\`\`\`sql
SELECT * FROM pg_locks
WHERE NOT granted;
\`\`\`

### Monitor Long-Running Transactions

\`\`\`sql
SELECT pid, usename, query, query_start
FROM pg_stat_activity
WHERE state = 'active'
AND query_start < NOW() - INTERVAL '5 seconds';
\`\`\`

### Booking Statistics

\`\`\`sql
SELECT 
  status,
  COUNT(*) as count,
  AVG(EXTRACT(EPOCH FROM (updated_at - created_at))) as avg_duration_sec
FROM bookings
GROUP BY status;
\`\`\`

## Testing Concurrency

### Load Testing Scenario

\`\`\`bash
# Send 100 concurrent booking requests for same show
for i in {1..100}; do
  curl -X POST http://localhost:5000/api/bookings/book \
    -H "Content-Type: application/json" \
    -d '{"showId":"123","userId":"user-'$i'","seatsToBook":1}' &
done
wait
\`\`\`

Expected: Only X bookings succeed (where X = available_seats), rest fail with INSUFFICIENT_SEATS error.

## Conclusion

The FOR UPDATE + SERIALIZABLE approach provides:
- **Strong correctness guarantees** against overbooking
- **Acceptable latency** for typical booking scenarios
- **Simple, maintainable code** that's easy to reason about
- **Native PostgreSQL support** without external dependencies

This is the recommended approach for most ticket booking systems.
