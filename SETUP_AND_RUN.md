# Complete Setup & Run Guide

This guide provides step-by-step instructions to build, run, and test the optimized full-stack news aggregator for 10,000+ concurrent users.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Backend Setup](#backend-setup)
3. [Frontend Setup](#frontend-setup)
4. [Environment Variables](#environment-variables)
5. [Running the Application](#running-the-application)
6. [Load Testing](#load-testing)
7. [Monitoring & Debugging](#monitoring--debugging)
8. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### System Requirements
- Node.js v16+ (v18+ recommended)
- npm v8+
- MongoDB 5.0+ (local or Atlas connection string)
- Port 5000 available (backend)
- Port 5173 available (frontend dev server)

### Accounts Required
1. **GNews API Key** - Get from https://gnewsapi.io/
2. **MongoDB Atlas** - Free account at https://www.mongodb.com/cloud/atlas (or local MongoDB)

### Install Node.js
```bash
# macOS using Homebrew
brew install node@18

# Ubuntu/Debian
sudo apt update
sudo apt install nodejs npm

# Verify installation
node --version  # v18.x.x
npm --version   # v9.x.x
```

### Install MongoDB (if using locally)
```bash
# macOS
brew install mongodb-community

# Ubuntu
sudo apt-get install -y mongodb-org

# Start MongoDB service
mongod
```

---

## Backend Setup

### 1. Install Backend Dependencies
```bash
cd /home/aditya/news
npm install
```

**Expected packages** (68 total):
- Core: express, mongoose, axios, bcryptjs, cors
- Optimization: compression, express-rate-limit, node-cron
- Monitoring: winston
- Utilities: dotenv, uuid
- Dev: nodemon

**Expected output:**
```
added 68 packages in 2m
up to date in 5s
```

### 2. Create Environment File
```bash
cp .env.example .env
nano .env
```

**Fill in the following values**:
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGO_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/news?retryWrites=true&w=majority
# OR for local: mongodb://localhost:27017/news

# API Keys
GNEWS_API_KEY=your-gnews-api-key-here

# Authentication
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# CORS
CORS_ORIGINS=http://localhost:5173,http://localhost:3000

# Cron Job Schedule (runs every 30 minutes)
CRON_SCHEDULE=*/30 * * * *

# News TTL (keep articles for 7 days)
NEWS_TTL_DAYS=7
```

### 3. Verify Backend Structure
```bash
ls -la
```

**Expected files**:
```
server.js
models/
  ├── newsModel.js
  ├── userModel.js
  └── ... (5+ models)
controllers/
  ├── newsController.js
  ├── authController.js
  └── ... (3+ controllers)
services/
  ├── newsService.js
  └── ... (2+ services)
middlewares/
  ├── auth.js
  ├── errorHandler.js
  ├── requestId.js
  └── requestLogger.js
utils/
  ├── cacheManager.js
  ├── logger.js
  └── validate.js
routes/
  ├── newsRoutes.js
  ├── authRoutes.js
  └── ... (3+ routes)
```

### 4. Test Backend Startup
```bash
npm start
```

**Expected output**:
```
2024-01-XX 10:30:45 - Server running on port 5000
2024-01-XX 10:30:46 - MongoDB connected
2024-01-XX 10:30:47 - Cron scheduler started
2024-01-XX 10:30:47 - Initializing news fetch...
```

**Access health check**:
```bash
curl http://localhost:5000/health
# Expected response: {"status":"ok","timestamp":"2024-01-XX...","uptime":XX}
```

### 5. Verify Database Connection
```bash
# In MongoDB shell or MongoDB Compass:
show databases
use news
db.news.countDocuments()
db.users.findOne()
```

---

## Frontend Setup

### 1. Install Frontend Dependencies
```bash
cd /home/aditya/news/frontend
npm install
```

**Expected packages** (150+):
- Core: react, react-dom, react-router-dom
- Build: vite, @vitejs/plugin-react
- Styling: tailwindcss, postcss
- PWA: vite-plugin-pwa, idb
- Icons: react-icons
- Utilities: axios

**Expected output:**
```
added 150+ packages in 3m
up to date in 8s
```

### 2. Verify Frontend Structure
```bash
ls -la
```

**Expected files**:
```
public/
  ├── sw.js (Service Worker)
  ├── manifest.json (PWA manifest)
  └── favicon.ico
src/
  ├── AppOptimized.jsx
  ├── components/
  │   ├── NewsCardOptimized.jsx
  │   ├── NavbarOptimized.jsx
  │   └── SkeletonLoader.jsx
  ├── pages/
  │   └── ArticleDetail.jsx
  ├── utils/
  │   ├── textUtils.js
  │   └── api.js
  ├── db.js (IndexedDB)
  ├── index.css
  └── main.jsx
vite.config.js
package.json
```

### 3. Update Vite Config (if needed)
```bash
cat vite.config.js
```

**Ensure it includes**:
```javascript
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default {
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'News Hub',
        short_name: 'News',
        // ... PWA config
      }
    })
  ],
  server: {
    proxy: {
      '/api': 'http://localhost:5000'
    }
  }
}
```

---

## Running the Application

### Option 1: Development Mode (Recommended for Testing)

**Terminal 1 - Backend**:
```bash
cd /home/aditya/news
npm start
# Output: Server running on port 5000
```

**Terminal 2 - Frontend**:
```bash
cd /home/aditya/news/frontend
npm run dev
# Output: VITE v4.x.x  ready in xxx ms
#         ➜  Local:   http://localhost:5173/
```

**Access the app**:
- Open browser: http://localhost:5173
- Expected: News Hub dashboard loads with skeleton loaders, then articles appear

### Option 2: Production Build

**Build frontend**:
```bash
cd /home/aditya/news/frontend
npm run build
# Output: dist/ folder with optimized static files
```

**Build analysis** (optional):
```bash
npm run build -- --analyze
# Shows bundle size breakdown
```

**Expected output**:
```
✓ built in 5.2s

dist/ structure:
  ├── index.html
  ├── assets/
  │   ├── index-xxxxx.js (main JS bundle)
  │   ├── ArticleDetail-xxxxx.js (code-split route)
  │   ├── index-xxxxx.css
  │   └── sw.js (service worker)
  └── manifest.json (PWA)
```

**Serve production build** (using simple HTTP server):
```bash
cd /home/aditya/news/frontend/dist
npx http-server -p 3000
# Access at: http://localhost:3000
```

---

## Load Testing

### Install Artillery
```bash
npm install -g artillery
# or: npx artillery
```

### Run Load Test

**Step 1: Start backend**:
```bash
cd /home/aditya/news
npm start
```

**Step 2: Run load test in new terminal**:
```bash
cd /home/aditya/news
artillery run artillery.yml
```

**Expected output**:
```
Phase:  Warm up
  Duration: 1m, Arrival rate: 10 req/s
  Requests: 123
  Response time: avg: 45ms, min: 12ms, max: 890ms, med: 35ms, p99: 120ms

Phase: Ramp up
  Duration: 2m, Arrival rate: 50 req/s
  Requests: 6000
  Response time: avg: 78ms, min: 15ms, max: 1200ms, med: 52ms, p99: 340ms

Phase: Stable load
  Duration: 3m, Arrival rate: 100 req/s
  Requests: 18000
  Response time: avg: 120ms, min: 18ms, max: 2100ms, med: 89ms, p99: 450ms

Summary report: 
  Ramp-up: OK
  Stable: OK
  All scenarios: OK
```

### Analyze Results

**Success criteria for 10,000+ concurrent users**:
- ✅ p99 response time < 1 second
- ✅ Error rate < 0.1%
- ✅ No connection timeouts
- ✅ Memory stays < 500MB
- ✅ CPU < 80%

**Check during load test** (in another terminal):
```bash
# Monitor memory and CPU
top -p $(lsof -t -i:5000)

# Monitor database connections
mongo --eval "db.currentOp()"
```

### Export Results
```bash
artillery run artillery.yml --output results.json
artillery report results.json --output report.html
# Results saved in: report.html
```

---

## Monitoring & Debugging

### View Logs

**Backend logs** (with Winston):
```bash
# Real-time logs
tail -f logs/error.log
tail -f logs/all.log

# Search logs
grep "error\|warn" logs/all.log
grep "request_id:abc123" logs/all.log
```

**Frontend logs** (browser console):
```javascript
// F12 > Console
// View service worker status
navigator.serviceWorker.getRegistrations()
  .then(regs => console.log(regs))

// Check IndexedDB
// Open DevTools > Application > Storage > IndexedDB > news
```

### Performance Monitoring

**Chrome DevTools**:
1. Open DevTools: F12
2. Go to: Performance tab
3. Click record, interact with app, stop
4. Analyze:
   - DOMContentLoaded < 2s
   - Largest Contentful Paint (LCP) < 2.5s
   - First Input Delay (FID) < 100ms

**Lighthouse Audit**:
1. DevTools > Lighthouse
2. Select: Mobile + Performance
3. Click: Analyze page load
4. Expected score: > 90

### Simulate Network Throttling
```
DevTools > Network tab > Throttling:
1. Fast 3G: 1.6 Mbps down, 750ms latency
2. Slow 3G: 400ms latency
3. Offline: Verify service worker caching works
```

### Monitor API Calls
```
DevTools > Network tab:
- Watch API requests to /api/*
- Verify caching headers
- Check response sizes
- Expected: first call ~50KB, cached calls ~2KB (etag)
```

---

## Troubleshooting

### Backend Issues

**Issue**: "Cannot find module 'errorHandler'"
```bash
# Solution: Ensure file exists
ls -la middlewares/errorHandler.js
# If missing, check server.js require path
grep "require.*error" server.js
```

**Issue**: "MongoDB connection denied"
```bash
# Check MONGO_URI in .env
echo $MONGO_URI

# Test connection
mongo "mongodb://..." --eval "db.adminCommand('ping')"

# Verify network access list in MongoDB Atlas
# Dashboard > Security > Network Access > Add Current IP
```

**Issue**: "GNews API rate limit exceeded"
```bash
# Free tier: 100 requests/day
# Solution: Check cache is working
curl http://localhost:5000/api/tech
# Response should have: "cached": true (second request)

# Monitor API calls
tail -f logs/all.log | grep "api call"
```

**Issue**: Port 5000 already in use
```bash
# Find process using port
lsof -i :5000

# Kill process
kill -9 <PID>

# Or use different port
PORT=5001 npm start
```

### Frontend Issues

**Issue**: "Service Worker failed to install"
```bash
# Solution: Clear site data
DevTools > Application > Storage > Clear all site data
# Refresh page

# Check manifest.json exists
ls -la frontend/public/manifest.json
```

**Issue**: "Articles not loading from backend"
```bash
# Check backend is running
curl http://localhost:5000/health

# Check CORS headers
curl -i http://localhost:5000/api/tech

# Check proxy configuration in vite.config.js
cat vite.config.js | grep proxy
```

**Issue**: "Images not loading (lazy loading issue)"
```bash
# Check image URLs are accessible
# F12 > Network > img filter
# Verify: Status 200, Size > 0

# Check image `src` is absolute URL, not relative
# <img src="https://..." loading="lazy" />
```

**Issue**: "Dark mode not saving"
```bash
# Check localStorage
localStorage.getItem('darkMode')

# Clear and try again
localStorage.clear()
localStorage.setItem('darkMode', 'true')
```

### Load Test Issues

**Issue**: "Connection refused - is backend running?"
```bash
# Start backend first
cd /home/aditya/news && npm start

# Verify backend responds
curl http://localhost:5000/health
```

**Issue**: "Artillery hangs or times out"
```bash
# Increase timeout in artillery.yml
timeout: 30
timeout: 60 (for slower systems)

# Or reduce arrival rate
arrivalRate: 50  # (instead of 150)
```

**Issue**: "High error rate (5xx responses)"
```bash
# Check backend logs
tail -f logs/error.log

# Verify MongoDB connection
db.pingCommand()

# Check memory/CPU
top

# Restart if needed
npm restart
```

---

## Performance Checklist

Before considering the application ready for production:

**Backend** ✅
- [ ] `npm start` runs without errors
- [ ] Health check returns 200: `curl http://localhost:5000/health`
- [ ] MongoDB connection successful
- [ ] JWT authentication working
- [ ] Cron jobs executing (check logs)
- [ ] Caching manager active (check hit rate)
- [ ] Rate limiting allows 100 req/min
- [ ] CORS configured correctly
- [ ] Environment variables loaded from .env

**Frontend** ✅
- [ ] `npm run dev` starts on :5173
- [ ] Articles load and display
- [ ] Search works immediately (< 50ms)
- [ ] Pagination ("Load More") works
- [ ] Bookmarks save to IndexedDB
- [ ] Dark mode toggle works
- [ ] Images load with lazy loading
- [ ] Navigation doesn't cause full page reload
- [ ] Service Worker registered

**Performance** ✅
- [ ] Initial load DOMContentLoaded < 2s
- [ ] Lighthouse Performance score > 90
- [ ] API response time < 500ms (uncached) / < 50ms (cached)
- [ ] Bundle size < 500KB (gzipped)
- [ ] Load test passes with p99 < 1s @ 100 req/s

**Security** ✅
- [ ] No API keys in frontend code
- [ ] Tokens in Authorization header only
- [ ] HTTPS enabled (in production)
- [ ] CORS origins restricted
- [ ] JWT secret strong (> 32 chars in production)

---

## Next Steps

### For Production Deployment

1. **Database**:
   - Use MongoDB Atlas (managed cloud)
   - Enable backups
   - Set up monitoring alerts

2. **Backend**:
   - Deploy to Node.js host (Heroku, Railway, Render)
   - Enable APM (New Relic, Datadog)
   - Add error tracking (Sentry)
   - Enable HTTPS

3. **Frontend**:
   - Deploy to CDN (Vercel, Netlify)
   - Enable automatic SSL
   - Set cache headers
   - Monitor Core Web Vitals

4. **Monitoring**:
   - Set up alerts for 5xx errors
   - Monitor response times
   - Track user metrics
   - Set up incident response

---

## Quick Start (TL;DR)

```bash
# 1. Setup
cd /home/aditya/news
cp .env.example .env
# Edit .env with your values

# 2. Install dependencies
npm install
cd frontend && npm install && cd ..

# 3. Run backend (Terminal 1)
npm start

# 4. Run frontend (Terminal 2)
cd frontend && npm run dev

# 5. Test at http://localhost:5173

# 6. Load test (Terminal 3)
artillery run artillery.yml

# 7. View logs
tail -f logs/all.log
```

---

**Questions?** Check the documentation files:
- [README.md](README.md) - Architecture & features
- [FRONTEND_OPTIMIZATION.md](FRONTEND_OPTIMIZATION.md) - React optimizations
- [/api documentation](README.md#api-endpoints) - Available endpoints
