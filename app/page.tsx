export default function Page() {
  return (
    <div style={{ fontFamily: "system-ui, sans-serif", padding: "2rem" }}>
      <h1>Ticket Booking System - Complete Project</h1>

      <div style={{ maxWidth: "800px", margin: "0 auto", lineHeight: "1.6" }}>
        <p>
          This is a full-stack ticket booking system with production-grade concurrency control. The project includes
          complete backend, frontend, documentation, and deployment guides.
        </p>

        <h2>Project Structure</h2>
        <ul>
          <li>
            <strong>Backend:</strong> Express.js + PostgreSQL with SERIALIZABLE transactions
          </li>
          <li>
            <strong>Frontend:</strong> React + Vite with Context API state management
          </li>
          <li>
            <strong>Database:</strong> PostgreSQL with row-level locking for concurrency control
          </li>
          <li>
            <strong>Deployment:</strong> Ready for Render, Railway (backend) and Vercel, Netlify (frontend)
          </li>
        </ul>

        <h2>Key Features</h2>
        <ul>
          <li>Row-level locking with FOR UPDATE prevents overbooking</li>
          <li>Automatic booking expiry after 2 minutes with background worker</li>
          <li>Interactive seat selection grid</li>
          <li>Admin dashboard for creating shows</li>
          <li>Full authentication flow with user and admin roles</li>
          <li>Responsive design for all devices</li>
        </ul>

        <h2>Documentation</h2>
        <ul>
          <li>
            <code>ARCHITECTURE.md</code> - System design, data flow, and concurrency strategy
          </li>
          <li>
            <code>DEPLOYMENT_GUIDE.md</code> - Step-by-step deployment instructions
          </li>
          <li>
            <code>SCALING_AND_ARCHITECTURE.md</code> - Scaling strategies from single-server to microservices
          </li>
          <li>
            <code>backend/CONCURRENCY_DESIGN.md</code> - Deep dive into concurrency control
          </li>
        </ul>

        <h2>Getting Started</h2>

        <h3>Backend Setup</h3>
        <pre style={{ backgroundColor: "#f5f5f5", padding: "1rem", overflow: "auto" }}>
          {`cd backend
npm install
npm run migrate
npm run dev`}
        </pre>

        <h3>Frontend Setup</h3>
        <pre style={{ backgroundColor: "#f5f5f5", padding: "1rem", overflow: "auto" }}>
          {`cd frontend
npm install
npm run dev`}
        </pre>

        <h2>API Endpoints</h2>

        <h3>Shows</h3>
        <ul>
          <li>POST /api/shows - Create a new show</li>
          <li>GET /api/shows - List all shows</li>
          <li>GET /api/shows/:id - Get show by ID</li>
        </ul>

        <h3>Bookings</h3>
        <ul>
          <li>POST /api/bookings/book - Book seats (with transaction safety)</li>
          <li>GET /api/bookings/:bookingId - Get booking status</li>
          <li>PATCH /api/bookings/:bookingId/confirm - Confirm booking</li>
          <li>GET /api/bookings/user/:userId - Get user's bookings</li>
          <li>POST /api/bookings/process-expired - Process expired bookings</li>
        </ul>

        <h2>Testing</h2>
        <ul>
          <li>Postman collection: Use backend/POSTMAN_COLLECTION.json</li>
          <li>Load testing: Run backend/load-test.sh for concurrent booking tests</li>
          <li>Video demo script: See VIDEO_NARRATION_SCRIPT.md for full presentation guide</li>
        </ul>

        <h2>Concurrency Control</h2>
        <p>
          The system uses PostgreSQL <code>SERIALIZABLE</code> transactions with row-level locking (
          <code>FOR UPDATE</code>) to ensure no overbooking occurs, even under extreme concurrent load. See
          ARCHITECTURE.md for details.
        </p>

        <h2>Deployment</h2>
        <p>Full deployment guides are provided in DEPLOYMENT_GUIDE.md for:</p>
        <ul>
          <li>Backend: Render or Railway</li>
          <li>Frontend: Vercel or Netlify</li>
          <li>Database: PostgreSQL on Render/Railway</li>
        </ul>

        <h2>Scaling</h2>
        <p>The architecture document outlines scaling strategies for increasing load:</p>
        <ul>
          <li>Phase 1: Single server with connection pooling</li>
          <li>Phase 2: Multiple API servers with load balancing</li>
          <li>Phase 3: Event-driven architecture with message queues</li>
          <li>Phase 4: Microservices for ultra-high load</li>
        </ul>

        <hr style={{ margin: "2rem 0" }} />

        <div style={{ backgroundColor: "#f0f7ff", padding: "1rem", borderRadius: "4px" }}>
          <h3>Next Steps</h3>
          <ol>
            <li>Download the code using the Code Project download button</li>
            <li>Follow the backend setup steps to start the Express server</li>
            <li>Start the frontend React development server</li>
            <li>Open http://localhost:3000 in your browser</li>
            <li>Try creating shows as admin and booking seats as user</li>
            <li>Deploy to Render/Vercel following the deployment guide</li>
          </ol>
        </div>

        <div style={{ backgroundColor: "#fef3cd", padding: "1rem", borderRadius: "4px", marginTop: "1rem" }}>
          <h3>Key Innovation</h3>
          <p>
            This system uses <strong>PostgreSQL SERIALIZABLE transactions with row-level locking</strong> to provide the
            strongest consistency guarantee. Unlike systems that use optimistic locking with retries, this approach
            guarantees no overbooking and no retry logic needed - transactions either succeed atomically or fail
            immediately with a clear error.
          </p>
        </div>
      </div>
    </div>
  )
}
