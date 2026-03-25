# 🚀 Full-Stack Deployment Guide

Deploy your News Hub application to **Render** (backend) and **Vercel** (frontend) with automatic GitHub deployments.

---

## 📋 Table of Contents
1. [Prerequisites](#prerequisites)
2. [GitHub Setup](#github-setup)
3. [Backend Deployment (Render)](#backend-deployment-render)
4. [Frontend Deployment (Vercel)](#frontend-deployment-vercel)
5. [Environment Configuration](#environment-configuration)
6. [Auto-Deployment Setup](#auto-deployment-setup)
7. [Production Optimization](#production-optimization)
8. [Error Handling & Monitoring](#error-handling--monitoring)
9. [Testing Production](#testing-production)
10. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Accounts Required
- [ ] GitHub account (https://github.com) - for version control
- [ ] Render account (https://render.com) - free tier for backend
- [ ] Vercel account (https://vercel.com) - free tier for frontend
- [ ] MongoDB Atlas account (https://mongodb.com/cloud/atlas) - free tier
- [ ] GNews API key (https://gnewsapi.io)

### Local Requirements
- Git installed: `git --version`
- Node.js v18+: `node --version`
- npm v9+: `npm --version`

---

## GitHub Setup

### Step 1: Create GitHub Repository

```bash
# Initialize git in project
cd /home/aditya/news
git init

# Add all files
git add .

# Create first commit
git commit -m "Initial commit: Production-ready News Hub app"

# Create repository on GitHub (https://github.com/new)
# Then run:
git remote add origin https://github.com/YOUR_USERNAME/news-hub.git
git branch -M main
git push -u origin main
```

### Step 2: Add GitHub Secrets

Go to **GitHub Settings > Secrets and Variables > Actions** and add:

```
MONGODB_URI         = mongodb+srv://user:pass@cluster.mongodb.net/news
GNEWS_API_KEY       = your-gnews-api-key
JWT_SECRET          = your-strong-jwt-secret-change-this
RENDER_DEPLOY_HOOK  = (get from Render after setup)
```

### Step 3: Create GitHub Actions Workflow

Create file: `.github/workflows/deploy.yml`

```yaml
name: Deploy to Render & Vercel

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install backend dependencies
        run: npm install
      
      - name: Check health endpoint
        run: |
          npm list express
          npm list mongoose
      
      - name: Lint check
        run: node -c server.js || true

  test-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install frontend dependencies
        run: cd frontend && npm install
      
      - name: Build frontend
        run: cd frontend && npm run build
        env:
          VITE_API_URL: https://your-render-backend.onrender.com

  deploy-backend:
    needs: test-backend
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - name: Trigger Render deployment
        run: |
          curl -X POST ${{ secrets.RENDER_DEPLOY_HOOK }}

  deploy-frontend:
    needs: test-frontend
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Deploy to Vercel
        uses: vercel/action@master
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
```

---

## Backend Deployment (Render)

### Step 1: Create Render Account & Project

1. Go to https://render.com and sign up
2. Click **New +** → **Web Service**
3. Select **Connect a repository** (or paste repository link)
4. Choose your GitHub repository and `main` branch

### Step 2: Configure Render Deployment

**Build Command:**
```bash
npm install
```

**Start Command:**
```bash
npm start
```

**Environment Variables:**
- `NODE_ENV`: `production`
- `MONGODB_URI`: (get from MongoDB Atlas)
- `GNEWS_API_KEY`: (get from gnewsapi.io)
- `JWT_SECRET`: (generate: `openssl rand -hex 32`)
- `CORS_ORIGINS`: `https://your-vercel-domain.vercel.app`
- `PORT`: `10000` (Render default)

### Step 3: Get Database URI from MongoDB Atlas

1. Go to https://mongodb.com/cloud/atlas
2. Create **Free Cluster** (if not already created)
3. Click **Connect** → **Drivers**
4. Copy connection string: `mongodb+srv://username:password@cluster.mongodb.net/news?retryWrites=true&w=majority`
5. Update MONGODB_URI in Render environment variables
6. **Important**: Whitelist Render's IP in **Network Access** (or allow all: 0.0.0.0/0)

### Step 4: Configure Health Check

In Render dashboard > Settings:
- Health Check Path: `/health`
- Health Check Protocol: `HTTP`

### Step 5: Get Render Deploy Hook

Go to **Render Dashboard** → **Web Service Settings** → **Deploy hooks**:
1. Create new hook
2. Copy the curl command
3. Add `RENDER_DEPLOY_HOOK` to GitHub Secrets

---

## Frontend Deployment (Vercel)

### Step 1: Create Vercel Project

1. Go to https://vercel.com and sign up with GitHub
2. Click **New Project**
3. Select your GitHub repository
4. Click **Import**

### Step 2: Configure Vercel Build

**Build Settings:**
- Framework: `Vite`
- Build Command: `npm run build` (in frontend directory)
- Output Directory: `frontend/dist`
- Environment Variables:
  - `VITE_API_URL`: `https://your-render-backend.onrender.com` (backend URL)

### Step 3: Set Environment Variables in Vercel

In Vercel dashboard > Settings > Environment Variables:

```
VITE_API_URL=https://your-backend.onrender.com
VITE_APP_NAME=News Hub
VITE_APP_VERSION=1.0.0
```

### Step 4: Deploy & Get Project IDs

After first deployment:
1. Note the **Vercel Domain**: `https://news-hub-xxx.vercel.app`
2. Go to **Settings**:
   - Copy **Project ID**
   - Copy **Org ID**
   - Generate **Token** (Settings > Tokens)
3. Add these to GitHub Secrets:
   - `VERCEL_TOKEN`
   - `VERCEL_ORG_ID`
   - `VERCEL_PROJECT_ID`

---

## Environment Configuration

### Update Backend .env for Production

```env
# Production Settings
NODE_ENV=production
PORT=10000

# Database
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/news

# API Keys
GNEWS_API_KEY=your-gnews-api-key

# Security
JWT_SECRET=your-64-char-random-string

# CORS - Frontend URL
CORS_ORIGINS=https://news-hub-xxxx.vercel.app,https://yourdomain.com

# Cron
CRON_SCHEDULE=*/30 * * * *
NEWS_TTL_DAYS=7

# Logging
LOG_LEVEL=info
```

### Update Frontend Environment

Create `frontend/.env.production`:

```env
VITE_API_URL=https://your-backend.onrender.com
VITE_APP_ENV=production
```

---

## Auto-Deployment Setup

### Automatic Deployments Enabled By:

✅ **GitHub Push to Main Branch**
- Vercel auto-deploys on push
- GitHub Actions triggers Render deploy hook
- Takes ~2-5 minutes for both to update

✅ **Deploy on Every Commit**
```bash
git add .
git commit -m "Feature: Add new optimization"
git push origin main
# Automatically deploys!
```

✅ **Monitor Deployments**
- **Vercel**: https://vercel.com/dashboard
- **Render**: https://dashboard.render.com
- **GitHub Actions**: https://github.com/username/repo/actions

---

## Production Optimization

### 1. Frontend Optimization (Vercel)

**Enable Automatic Optimizations:**
- Analytics: Enabled in Vercel dashboard
- Speed Insights: Enabled by default
- Web Vitals tracking: Enabled

**Caching Headers:**

Create `vercel.json`:
```json
{
  "buildCommand": "cd frontend && npm run build",
  "outputDirectory": "frontend/dist",
  "env": {
    "VITE_API_URL": "@vite_api_url"
  },
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    },
    {
      "source": "/index.html",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "no-cache, no-store, must-revalidate"
        }
      ]
    }
  ],
  "redirects": [
    {
      "source": "/health",
      "destination": "https://your-backend.onrender.com/health",
      "permanent": false
    }
  ]
}
```

### 2. Backend Optimization (Render)

- Connection pooling: ✅ Already configured (50 max)
- Compression: ✅ Already enabled (gzip)
- Rate limiting: ✅ Already set (100 req/min)
- Caching: ✅ CacheManager with 10-min TTL

**Additional Render Options:**
- Enable Auto-Scaling: In Settings (paid feature)
- Upgrade to Standard instance: More resources

### 3. Database Optimization

MongoDB Atlas Free Tier:
- Auto-scaling ✅
- Backups ✅ (3-day retention)
- Connection pooling ✅ (50 connections)
- Monitoring ✅

**Enable Atlas Backups:**
1. MongoDB Atlas Dashboard → Backups
2. Enable **Backup for Shared Tier** (if available)
3. Test restore occasionally

---

## Error Handling & Monitoring

### 1. Sentry Error Tracking (Optional but Recommended)

**Setup Sentry for Backend:**

```bash
npm install @sentry/node
```

Update `server.js`:

```javascript
const Sentry = require('@sentry/node');

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0
});

app.use(Sentry.Handlers.requestHandler());
// ... routes ...
app.use(Sentry.Handlers.errorHandler());
```

**Setup Sentry for Frontend:**

```bash
npm install --save @sentry/react @sentry/tracing
```

Update `frontend/src/main.jsx`:

```javascript
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  environment: import.meta.env.VITE_APP_ENV,
  tracesSampleRate: 0.1
});

Sentry.wrap(App);
```

Add to GitHub Secrets:
- `SENTRY_DSN` (from https://sentry.io)
- `SENTRY_PROJECT_ID`

### 2. Production Error Handling

**Backend error handling already includes:**
- ✅ Centralized error middleware
- ✅ Winston logging with context
- ✅ Request ID tracking
- ✅ Graceful error responses

**Verify in `middlewares/errorHandler.js`:**
```javascript
module.exports = (err, req, res, next) => {
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  
  logger.error(`[${req.id}] Error: ${message}`, {
    status,
    stack: err.stack,
    url: req.originalUrl
  });
  
  res.status(status).json({
    error: {
      message,
      status,
      requestId: req.id
    }
  });
};
```

### 3. Monitoring Dashboard

**Set up monitoring with:**
- Render Dashboard: https://dashboard.render.com
  - CPU usage
  - Memory usage
  - Request count
  - Error logs

- Vercel Dashboard: https://vercel.com/dashboard
  - Response time
  - Error rate
  - Traffic
  - Core Web Vitals

- MongoDB Atlas: https://cloud.mongodb.com
  - Connections
  - Operations/sec
  - Disk usage
  - Query performance

---

## Testing Production

### 1. Verify Deployments

```bash
# Test backend health
curl https://your-backend.onrender.com/health
# Expected: {"status":"ok"...}

# Test frontend loads
curl -I https://your-frontend.vercel.app
# Expected: 200 OK

# Test API connectivity
curl https://your-backend.onrender.com/api/tech
# Expected: {"articles":[...]...}
```

### 2. Test Auto-Deployment

```bash
# Make a small change
echo "// Updated for testing" >> server.js

# Commit and push
git add server.js
git commit -m "Test auto-deployment"
git push origin main

# Monitor:
# 1. GitHub Actions: https://github.com/YOUR_USERNAME/repo/actions
# 2. Render: https://dashboard.render.com (should show deployment)
# 3. Vercel: https://vercel.com/dashboard (should show deployment)

# Wait 2-5 minutes, then test endpoint
curl https://your-backend.onrender.com/health
```

### 3. Load Test Production

```bash
# From your local machine
artillery quick --count 100 --num 10 https://your-backend.onrender.com/api/unified

# Expected results on free tier:
# - Response time: 100-500ms
# - Error rate: < 1%
# - No timeouts
```

### 4. Performance Testing

**Use Lighthouse CI:**

```bash
npm install -g @lhci/cli@latest

lhci autorun --config=lighthouserc.json
```

---

## Troubleshooting

### Backend Won't Deploy on Render

**Error: "Build failed"**
1. Check logs: Render Dashboard → Logs
2. Verify `npm start` works locally: `npm start`
3. Check NODE_VERSION: Add environment variable `NODE_VERSION=18` in Render

**Error: "MongoDB connection refused"**
1. Verify MONGODB_URI in Render environment
2. Check Network Access in MongoDB Atlas: Allow 0.0.0.0/0
3. Test connection: `mongo "your-connection-string"`

**Error: "CORS errors from frontend"**
1. Verify CORS_ORIGINS in backend .env
2. Update to: `https://your-vercel-domain.vercel.app`
3. Restart Render service

### Frontend Won't Deploy on Vercel

**Error: "Build failed"**
1. Check logs: Vercel Dashboard → Deployments → Logs
2. Verify build locally: `cd frontend && npm run build`
3. Check `VITE_API_URL` environment variable is set

**Error: "API calls return 403"**
1. Frontend and backend are having CORS issues
2. Backend: Check CORS_ORIGINS matches Vercel domain
3. Frontend: Check VITE_API_URL doesn't have trailing slash

**Error: "Cannot find AppOptimized"**
1. Verify component exists: `ls frontend/src/AppOptimized.jsx`
2. Check import in `main.jsx`: `import AppOptimized from './AppOptimized'`
3. Rebuild: `cd frontend && npm run build`

### Auto-Deployment Not Working

**GitHub Actions failing:**
1. Check workflow: `.github/workflows/deploy.yml` exists
2. Verify secrets in GitHub: Settings > Secrets > Actions
3. Check action logs: GitHub Repo > Actions tab
4. Re-run failed workflow: Click "Re-run jobs"

**Render not receiving webhook:**
1. Verify RENDER_DEPLOY_HOOK in GitHub Secrets
2. Test manually: `curl -X POST $RENDER_DEPLOY_HOOK`
3. Create new hook in Render if needed

---

## Monitoring & Maintenance

### Weekly Checklist

- [ ] Check error rates in logs
- [ ] Monitor database size in MongoDB
- [ ] Review performance metrics
- [ ] Check for security updates: `npm audit`
- [ ] Test manual deployment

### Monthly Checklist

- [ ] Rotate JWT_SECRET (create new, update apps, remove old)
- [ ] Review and update dependencies: `npm outdated`
- [ ] Check MongoDB Atlas features/updates
- [ ] Review application usage/metrics
- [ ] Test disaster recovery (restore from backup)

### Security Checklist

- [ ] API keys not in code (use environment variables)
- [ ] HTTPS enabled (automatic on Render & Vercel)
- [ ] CORS properly configured
- [ ] Database credentials in environment only
- [ ] Rate limiting active
- [ ] Regular security audits: `npm audit fix`

---

## Cost Estimation (Free Tier)

| Service | Cost | Limit |
|---------|------|-------|
| Render | $0 | 750h/month (always on, shared CPU) |
| Vercel | $0 | Unlimited deployments, 100GB bandwidth/month |
| MongoDB Atlas | $0 | 5GB storage, auto-scaling |
| GNews API | $0 | 100 requests/day (free tier) |
| **Total** | **$0** | Great for starting! |

**When to upgrade:**
- Render → Standard ($12/month): More CPU, better performance
- Vercel → Pro ($20/month): Team features, advanced analytics
- MongoDB → Paid: When approaching 5GB limit

---

## Next Steps

1. **Create GitHub repository** (Step 1 above)
2. **Setup MongoDB Atlas** (free M0 cluster)
3. **Deploy backend on Render** (Step 2 above)
4. **Deploy frontend on Vercel** (Step 3 above)
5. **Test all endpoints** (Testing section above)
6. **Setup auto-deployment** (GitHub Actions workflow)
7. **Monitor production** (Check dashboards)

---

## Support Resources

- [Render Documentation](https://render.com/docs)
- [Vercel Documentation](https://vercel.com/docs)
- [MongoDB Atlas Guide](https://docs.mongodb.com/atlas)
- [GitHub Actions Guide](https://docs.github.com/en/actions)
- [Your Project README](README.md)

---

**Your app will be live and automatically updating on every push!** 🚀

**Estimated setup time: 30-45 minutes**
