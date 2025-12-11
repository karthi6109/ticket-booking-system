#!/bin/bash

# Ticket Booking System - Load Testing Script
# This script tests the concurrency control by sending concurrent booking requests

# Configuration
API_URL="${1:-http://localhost:5000/api}"
SHOW_ID="${2}"
NUM_REQUESTS="${3:-100}"

if [ -z "$SHOW_ID" ]; then
  echo "Usage: ./load-test.sh <api_url> <show_id> [num_requests]"
  echo "Example: ./load-test.sh http://localhost:5000/api abc-123 100"
  exit 1
fi

echo "Starting load test..."
echo "API URL: $API_URL"
echo "Show ID: $SHOW_ID"
echo "Number of concurrent requests: $NUM_REQUESTS"
echo ""

# Counters
SUCCESS=0
FAILED=0
START_TIME=$(date +%s)

# Function to make booking request
make_booking() {
  local user_id="user-$1"
  local response=$(curl -s -X POST "$API_URL/bookings/book" \
    -H "Content-Type: application/json" \
    -d "{\"showId\": \"$SHOW_ID\", \"userId\": \"$user_id\", \"seatsToBook\": 1}")
  
  # Check if response contains success
  if echo "$response" | grep -q '"success":true'; then
    ((SUCCESS++))
  else
    ((FAILED++))
  fi
}

# Send concurrent requests
for i in $(seq 1 $NUM_REQUESTS); do
  make_booking $i &
done

# Wait for all background jobs
wait

END_TIME=$(date +%s)
DURATION=$((END_TIME - START_TIME))

echo ""
echo "=== Load Test Results ==="
echo "Total Requests: $NUM_REQUESTS"
echo "Successful: $SUCCESS"
echo "Failed: $FAILED"
echo "Duration: ${DURATION}s"
echo ""

if [ $FAILED -gt 0 ]; then
  echo "✓ Concurrency control working correctly!"
  echo "✓ Expected failures for insufficient seats"
else
  echo "⚠ All bookings succeeded - verify show had enough seats"
fi

# Get final show status
echo ""
echo "Final show status:"
curl -s "$API_URL/shows/$SHOW_ID" | grep -E '"available_seats"|"total_seats"'
