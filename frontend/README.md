# Ticket Booking System - Frontend

## Overview

A React-based frontend for the ticket booking system with support for both user and admin roles.

## Features

- **User Dashboard**: View available shows and book tickets
- **Seat Selection**: Interactive seat grid with visual feedback
- **Booking Management**: Track booking status and history
- **Admin Panel**: Create shows and manage inventory
- **Mock Authentication**: Demo user and admin roles
- **Error Boundaries**: Graceful error handling
- **Responsive Design**: Works on desktop, tablet, and mobile

## Tech Stack

- React 18+
- React Router v6
- Vite
- Context API for state management
- CSS3 for styling

## Installation

1. Clone the repository
2. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`

3. Create a `.env.local` file:
   \`\`\`
   VITE_API_URL=http://localhost:5000/api
   \`\`\`

4. Start the development server:
   \`\`\`bash
   npm run dev
   \`\`\`

5. Open http://localhost:3000 in your browser

## Project Structure

\`\`\`
src/
├── context/           # React Context providers
│   ├── AuthContext.jsx
│   ├── ShowsContext.jsx
│   └── BookingContext.jsx
├── pages/            # Page components
│   ├── HomePage.jsx
│   ├── BookingPage.jsx
│   └── AdminPage.jsx
├── components/       # Reusable components
│   ├── SeatGrid.jsx
│   ├── ShowCard.jsx
│   ├── BookingForm.jsx
│   └── ErrorBoundary.jsx
├── styles/          # Global styles
│   └── global.css
└── App.jsx          # Main app component
\`\`\`

## Key Features Explained

### Authentication

The app uses mock authentication with two roles:
- **User**: Can browse and book shows
- **Admin**: Can create shows and view analytics

Click "Log In" on the home page to demo different roles.

### Seat Selection

The interactive seat grid shows:
- Available seats (green)
- Selected seats (darker green)
- Booked seats (gray, disabled)

Seats are organized in rows (A, B, C, etc.) with column numbers.

### Booking Flow

1. Select a show from the home page
2. Click "Book Now" to go to the booking page
3. Select desired seats on the grid
4. Confirm booking
5. Booking is created with PENDING status
6. You have 2 minutes to confirm before it expires

### Admin Dashboard

Admins can:
- Create new shows with name, date, and seat count
- View all shows and their statistics
- See real-time booking percentages

## API Integration

The frontend communicates with the backend API:

| Endpoint | Method | Purpose |
|----------|--------|---------|
| /api/shows | GET | List all shows |
| /api/shows | POST | Create a new show |
| /api/bookings/book | POST | Book seats |
| /api/bookings/:id | GET | Get booking status |
| /api/bookings/:id/confirm | PATCH | Confirm booking |

## Environment Variables

- `VITE_API_URL`: Backend API base URL (default: http://localhost:5000/api)

## Building for Production

\`\`\`bash
npm run build
\`\`\`

Output files are in the `dist/` folder.

## Deployment

### Vercel

1. Push code to GitHub
2. Connect repository to Vercel
3. Set environment variables
4. Deploy!

### Netlify

1. Push code to GitHub
2. Connect repository to Netlify
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Deploy!

## Performance Tips

- Context API is used for global state instead of Redux for simplicity
- Components are split for better code organization
- Images are optimized
- CSS is minimized in production

## Common Issues

**Issue**: "Cannot reach backend API"
- Make sure backend is running on port 5000
- Check VITE_API_URL environment variable
- Verify CORS is enabled on backend

**Issue**: "Bookings not persisting"
- Check that PostgreSQL is running
- Verify DATABASE_URL is set correctly
- Run migrations: `npm run migrate`

## License

MIT
