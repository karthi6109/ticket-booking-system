# Deployment Guide

## Prerequisites

- Node.js 18+
- PostgreSQL account (local or cloud)
- Git repository
- Vercel or Netlify account (for frontend)
- Render or Railway account (for backend)

## Backend Deployment (Render)

### Step 1: Setup Render Account

1. Go to [render.com](https://render.com)
2. Sign up with GitHub
3. Create new Web Service

### Step 2: Configure Backend Service

1. Select "Node" as runtime
2. Build command: `npm install`
3. Start command: `npm start`
4. Environment variables:
   \`\`\`
   DATABASE_URL=postgresql://user:password@host:port/dbname
   PORT=3000
   NODE_ENV=production
   \`\`\`

### Step 3: Setup PostgreSQL (Render)

1. Create PostgreSQL instance on Render
2. Copy connection string
3. Add to DATABASE_URL

### Step 4: Run Migrations

After deployment:
1. SSH into Render instance
2. Run: `npm run migrate`
3. Or execute SQL schema manually

### Step 5: Test Backend

\`\`\`bash
curl https://your-backend-url.com/health
# Should return: { status: "Server is running" }
\`\`\`

## Frontend Deployment (Vercel)

### Step 1: Push Code to GitHub

\`\`\`bash
git add .
git commit -m "Initial commit"
git push origin main
\`\`\`

### Step 2: Connect to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Import GitHub repository
4. Select `frontend` directory as root

### Step 3: Set Environment Variables

In Vercel project settings:

\`\`\`
VITE_API_URL=https://your-backend-url.com/api
\`\`\`

### Step 4: Deploy

1. Vercel automatically builds on push
2. Build command: `npm run build`
3. Output directory: `dist`

### Step 5: Test Frontend

1. Visit your Vercel URL
2. Click "Log In" to authenticate
3. Try creating a show (as admin)
4. Try booking seats (as user)

## Alternative: Railway Deployment

### Backend on Railway

1. Go to [railway.app](https://railway.app)
2. Create new project
3. Add from GitHub
4. Add PostgreSQL plugin
5. Set environment variables
6. Deploy!

## Alternative: Netlify Deployment

### Frontend on Netlify

1. Go to [netlify.com](https://netlify.com)
2. Create new site from Git
3. Select GitHub repository
4. Build command: `npm run build`
5. Publish directory: `dist`
6. Set environment variables
7. Deploy!

## Environment Variables

### Backend (.env)

\`\`\`
DATABASE_URL=postgresql://user:pass@localhost:5432/ticket_booking
PORT=5000
NODE_ENV=production
\`\`\`

### Frontend (.env or Vercel/Netlify settings)

\`\`\`
VITE_API_URL=https://backend-url.com/api
\`\`\`

## Database Setup

### Local Development

\`\`\`bash
# Create database
createdb ticket_booking

# Connect
psql ticket_booking

# Run migrations
npm run migrate
\`\`\`

### Cloud (Render)

1. Render creates PostgreSQL instance
2. Copy connection string
3. Connection string format:
   \`\`\`
   postgresql://user:password@hostname:5432/dbname
   \`\`\`

## Testing After Deployment

### Backend Testing

\`\`\`bash
# Health check
curl https://backend-url.com/health

# Create a show
curl -X POST https://backend-url.com/api/shows \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Show",
    "startTime": "2024-12-25T20:00:00Z",
    "totalSeats": 50
  }'

# Get shows
curl https://backend-url.com/api/shows
\`\`\`

### Frontend Testing

1. Open frontend URL in browser
2. Login as user
3. Verify shows load
4. Try booking (should fail if backend not connected)
5. Check console for API errors

## Common Issues & Fixes

### Issue: Frontend can't reach backend

**Problem**: CORS error or API not connecting

**Solutions**:
1. Check VITE_API_URL is correct
2. Verify backend is running (`/health` check)
3. Check CORS headers on backend
4. Verify both URLs use HTTPS in production

### Issue: Database connection error

**Problem**: `connect ECONNREFUSED` or `FATAL: role`

**Solutions**:
1. Verify DATABASE_URL is correct
2. Ensure PostgreSQL is running
3. Check username/password
4. Verify database exists
5. Run migrations: `npm run migrate`

### Issue: "Invalid isolation level" error

**Problem**: PostgreSQL doesn't support SERIALIZABLE

**Solutions**:
1. Update PostgreSQL to 12+ (supports SERIALIZABLE)
2. Check pg version: `psql --version`
3. Recreate database with correct settings

### Issue: Booking fails immediately

**Problem**: Possible transaction timeout

**Solutions**:
1. Increase connection pool timeout
2. Check backend logs for errors
3. Verify database is responsive
4. Monitor concurrent connections

## Performance Optimization

### Backend

1. **Connection Pooling**: Increase max connections in production
2. **Database Indexes**: Already defined in schema
3. **Caching**: Add Redis for frequently accessed shows
4. **Load Balancing**: Deploy multiple instances behind load balancer

### Frontend

1. **Code Splitting**: Vite handles automatically
2. **Image Optimization**: No heavy images currently
3. **Lazy Loading**: Add for future features
4. **CDN**: Vercel provides automatic CDN caching

## Monitoring & Logging

### Render/Railway Dashboard

- View real-time logs
- Monitor CPU/Memory
- Check deployment status

### Database Monitoring

\`\`\`sql
-- Monitor active connections
SELECT datname, count(*) FROM pg_stat_activity GROUP BY datname;

-- Monitor query performance
SELECT mean_time, calls, query FROM pg_stat_statements LIMIT 10;
\`\`\`

### Frontend Monitoring

- Use Vercel Analytics
- Monitor Core Web Vitals
- Track error rates

## Rollback Procedure

### If Deployment Fails

**Render Backend**:
1. Go to Deployment History
2. Select previous successful deployment
3. Click "Rollback"

**Vercel Frontend**:
1. Go to Deployments
2. Find previous successful build
3. Click "Promote to Production"

## Security Checklist

- [ ] HTTPS enabled on both services
- [ ] Environment variables not in code
- [ ] Database credentials secure
- [ ] CORS restricted to production frontend URL
- [ ] Rate limiting enabled
- [ ] Input validation on backend
- [ ] SQL injection prevention (parameterized queries)
- [ ] Error messages don't leak sensitive info

## Database Backup

### Automated Backups (Render/Railway)

- Render: Automatic backups enabled
- Railway: Configure retention policy

### Manual Backup

\`\`\`bash
# Export database
pg_dump ticket_booking > backup.sql

# Restore from backup
psql ticket_booking < backup.sql
\`\`\`

## Next Steps

1. Setup monitoring and alerts
2. Configure automated backups
3. Setup CI/CD pipeline
4. Add authentication (JWT/OAuth)
5. Implement rate limiting
6. Add API documentation (OpenAPI/Swagger)
7. Setup load testing
8. Configure auto-scaling

## Support

- Render: [docs.render.com](https://docs.render.com)
- Railway: [railway.app/docs](https://railway.app/docs)
- Vercel: [vercel.com/docs](https://vercel.com/docs)
- PostgreSQL: [postgresql.org/docs](https://postgresql.org/docs)
