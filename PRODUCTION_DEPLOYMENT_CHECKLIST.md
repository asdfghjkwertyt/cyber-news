# ✅ PRODUCTION DEPLOYMENT CHECKLIST

Complete this checklist before going live.

---

## 📋 Pre-Deployment (Local)

### Code Quality
- [ ] No `console.log(passwords, apiKeys, tokens)` in code
- [ ] All sensitive values in `.env` (not in code)
- [ ] No hardcoded URLs (e.g., localhost)
- [ ] All TODOs and FIXMEs addressed
- [ ] Code reviewed for security issues
- [ ] Dependencies audited: `npm audit`
- [ ] No unused dependencies

### Testing
- [ ] Application runs locally: `npm start`
- [ ] Frontend builds: `cd frontend && npm run build`
- [ ] Health endpoint works: `curl http://localhost:5000/health`
- [ ] API endpoints respond: `curl http://localhost:5000/api/unified`
- [ ] Frontend loads: `http://localhost:5173`
- [ ] All features tested locally
- [ ] Error handling works properly

### Documentation
- [ ] README has current information
- [ ] DEPLOYMENT_GUIDE.md is complete
- [ ] Environment variables documented
- [ ] Installation steps are accurate
- [ ] API documentation is current

### Git Repository
- [ ] Repository created on GitHub
- [ ] All code committed
- [ ] No API keys committed (check: `git log -p` for secrets)
- [ ] `.gitignore` includes: `node_modules/`, `.env`, `logs/`
- [ ] Branch protection enabled

---

## 🔧 Database Setup

### MongoDB Atlas
- [ ] Account created at https://mongodb.com/cloud/atlas
- [ ] Free M0 cluster created
- [ ] Database user created (not admin)
- [ ] Connection string copied
- [ ] Network access: Allow 0.0.0.0/0 (or specific IPs)
- [ ] Connection tested locally: `mongo "your-connection-string"`
- [ ] Backups enabled (if available)
- [ ] IP whitelist includes Render's IP address

### Connection Testing
```bash
# Test from terminal
mongo "mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/news"
# Should connect successfully
```

---

## 🌐 Backend Deployment (Render)

### Render Setup
- [ ] Account created at https://render.com
- [ ] GitHub account connected
- [ ] Repository authorized

### Create Web Service
- [ ] Repository selected
- [ ] Branch set to `main`
- [ ] Build command: `npm install`
- [ ] Start command: `npm start`
- [ ] Environment variables configured:
  - [ ] `NODE_ENV=production`
  - [ ] `MONGODB_URI` (from MongoDB Atlas)
  - [ ] `GNEWS_API_KEY` (from gnewsapi.io)
  - [ ] `JWT_SECRET` (strong random string: `openssl rand -hex 32`)
  - [ ] `CORS_ORIGINS` (your Vercel domain)
  - [ ] `PORT=10000`
  - [ ] `CRON_SCHEDULE=*/30 * * * *`
  - [ ] `NEWS_TTL_DAYS=7`
  - [ ] `LOG_LEVEL=info`

### Health Check Configuration
- [ ] Health Check Path: `/health`
- [ ] Health Check Protocol: `HTTP`
- [ ] enabled: yes

### Initial Deployment
- [ ] Service deployed successfully
- [ ] No build errors
- [ ] Logs show "Server running on port 10000"
- [ ] Service is "Live"

### Post-Deployment Testing
```bash
# Test health endpoint
curl https://your-backend.onrender.com/health

# Expected response:
# {"status":"ok","uptime":...,"environment":"production"...}
```

### Get Deploy Hook
- [ ] Navigate to Web Service Settings
- [ ] Find "Deploy Hooks" section
- [ ] Create new hook
- [ ] Copy deploy hook URL
- [ ] Add to GitHub Secrets as `RENDER_DEPLOY_HOOK`

---

## 🎨 Frontend Deployment (Vercel)

### Vercel Setup
- [ ] Account created at https://vercel.com
- [ ] GitHub account connected
- [ ] Repository authorized

### Import Project
- [ ] Select repository
- [ ] Framework: Vite (auto-detected)
- [ ] Build Command: `npm run build` (in frontend)
- [ ] Output Directory: `frontend/dist`
- [ ] Root Directory: (leave empty)

### Environment Variables
- [ ] `VITE_API_URL`: `https://your-backend.onrender.com`
- [ ] `VITE_APP_ENV`: `production`
- [ ] Additional variables as needed

### Deploy
- [ ] Project deployed successfully
- [ ] No build errors
- [ ] Deployment live
- [ ] Note Vercel domain (e.g., `https://your-app.vercel.app`)

### Generate Vercel Tokens
- [ ] Vercel Account Settings > Tokens
- [ ] Generate new token
- [ ] Copy token value
- [ ] Add to GitHub Secrets as `VERCEL_TOKEN`

### Get Vercel Project IDs
- [ ] Project Settings > General
- [ ] Copy Project ID
- [ ] Add to GitHub Secrets as `VERCEL_PROJECT_ID`
- [ ] Account Settings > General
- [ ] Copy Team ID (if applicable)
- [ ] Add to GitHub Secrets as `VERCEL_ORG_ID`

### Post-Deployment Testing
```bash
# Test frontend loads
curl -I https://your-app.vercel.app
# Should return 200 OK

# Test API connection in browser
# F12 > Network > make a request > check API calls
```

---

## 🔐 Security Configuration

### Backend CORS
- [ ] `CORS_ORIGINS` updated in Render env vars
- [ ] Include: your Vercel domain
- [ ] Format: `https://your-app.vercel.app`
- [ ] Test CORS headers:
```bash
curl -H "Origin: https://your-app.vercel.app" \
  -H "Access-Control-Request-Method: GET" \
  -v https://your-backend.onrender.com/api/tech
```

### JWT Secret
- [ ] Generated strong random string: `openssl rand -hex 32`
- [ ] Stored in Render env vars (NOT in Git)
- [ ] Rotated from development secret

### API Keys Security
- [ ] Never in code (only in env vars)
- [ ] Unique keys per environment (dev/prod)
- [ ] GNews API key rotatable
- [ ] MongoDB credentials strong password

### HTTPS/SSL
- [ ] Render: automatic HTTPS ✓
- [ ] Vercel: automatic HTTPS ✓
- [ ] Test: both sites accessible via HTTPS

### Database Security
- [ ] MongoDB user is NOT admin user
- [ ] Whitelist Render's IP in Network Access
- [ ] Strong password for MongoDB user
- [ ] Backups configured (if available)

---

## 🤖 GitHub Actions & Auto-Deployment

### Create Workflow File
- [ ] `.github/workflows/deploy.yml` exists
- [ ] File contains all required jobs
- [ ] Trigger on push to `main` branch

### Configure GitHub Secrets
- [ ] `RENDER_DEPLOY_HOOK` - from Render
- [ ] `VERCEL_TOKEN` - from Vercel
- [ ] `VERCEL_ORG_ID` - from Vercel
- [ ] `VERCEL_PROJECT_ID` - from Vercel
- [ ] Secrets are NOT visible in logs

### Test Auto-Deployment
```bash
# 1. Make a small change
echo "// Test deployment" >> .env.example

# 2. Commit and push
git add .env.example
git commit -m "test: verify auto-deployment"
git push origin main

# 3. Monitor deployment
# - GitHub: https://github.com/YOUR_USERNAME/repo/actions
# - Render: https://dashboard.render.com
# - Vercel: https://vercel.com/dashboard
```

- [ ] GitHub Actions workflow runs
- [ ] Backend deployment triggered
- [ ] Frontend deployment triggered
- [ ] Both complete successfully

---

## 📊 Monitoring & Logging

### Render Dashboard
- [ ] https://dashboard.render.com accessible
- [ ] Service shows "Live"
- [ ] Logs accessible
- [ ] Metrics visible (CPU, Memory, Requests)

### Vercel Dashboard
- [ ] https://vercel.com/dashboard accessible
- [ ] Project shows "Production"
- [ ] Edge Function logs accessible
- [ ] Analytics/Performance visible

### MongoDB Atlas
- [ ] https://cloud.mongodb.com accessible
- [ ] Cluster shows "Active"
- [ ] Metrics visible
- [ ] Backups showing

### Test Logging
```bash
# Check backend logs on Render
# Dashboard > Logs tab > view recent logs

# Check error logging in production
curl https://your-backend.onrender.com/api/nonexistent
# Should log error with request ID
```

---

## 🧪 Production Testing

### Endpoint Testing
```bash
# Health check
curl https://your-backend.onrender.com/health

# Tech news API
curl https://your-backend.onrender.com/api/tech

# Unified feed
curl https://your-backend.onrender.com/api/unified?page=1&limit=10

# Frontend API connection
curl https://your-frontend.vercel.app
```

### Load Testing
```bash
# Install artillery
npm install -g artillery

# Run light load test
artillery quick --count 10 --num 5 https://your-backend.onrender.com/health

# Expected: all successful responses
```

### Feature Testing
- [ ] Home page loads
- [ ] Articles display
- [ ] Search works
- [ ] Filters work
- [ ] Dark mode toggles
- [ ] Bookmarks save
- [ ] Service Worker installed
- [ ] Offline mode works (Chrome > Application > Service Workers)

### Error Handling Testing
- [ ] 404 error returns proper response
- [ ] 500 error returns proper response
- [ ] Network error shows graceful message
- [ ] Error logs appear in Render logs

### Performance Testing
```bash
# Lighthouse audit
# Chrome DevTools > Lighthouse > Analyze page load

# Expected scores:
# - Performance: > 80
# - Accessibility: > 90
# - Best Practices: > 90
# - SEO: > 90
```

---

## 📧 Post-Deployment

### Notify Team
- [ ] Share frontend URL with team
- [ ] Share backend API docs
- [ ] Provide monitoring dashboard links
- [ ] Document how to check logs

### Monitoring Setup
- [ ] Set up error tracking (Sentry - optional)
- [ ] Set up performance monitoring (optional)
- [ ] Configure alerts for errors/downtime
- [ ] Create runbook for common issues

### Documentation Update
- [ ] README updated with production URLs
- [ ] DEPLOYMENT_GUIDE.md with actual credentials removed
- [ ] Runbook created for on-call team
- [ ] Troubleshooting guide updated

### Communication
- [ ] Status page created (if applicable)
- [ ] Team notified of deployment
- [ ] Users notified of new features (if applicable)
- [ ] Support team trained on new features

---

## 🔄 Ongoing Maintenance

### Daily (Automated)
- [ ] GitHub Actions runs deployment tests
- [ ] Health checks monitor both services
- [ ] Logs are being collected

### Weekly
- [ ] Check error logs for patterns
- [ ] Review performance metrics
- [ ] Monitor database size
- [ ] Check for security alerts

### Monthly
- [ ] Update dependencies: `npm outdated`
- [ ] Security audit: `npm audit`
- [ ] Review and rotate JWT_SECRET (if needed)
- [ ] Test backup/restore procedure
- [ ] Review cost estimates (free tier usage)

### Quarterly
- [ ] Performance profiling
- [ ] Database optimization
- [ ] Security audit
- [ ] Capacity planning

---

## ✅ Final Verification

- [ ] Both services responding at https URLs
- [ ] Frontend connects to backend API
- [ ] Auto-deployment working (test with push)
- [ ] Monitoring dashboards accessible
- [ ] Error logging working
- [ ] Team aware of monitoring process
- [ ] Runbooks documented
- [ ] Post-incident procedures defined

---

## 📝 Deployment Summary

**Backend URL**: `https://your-backend.onrender.com`  
**Frontend URL**: `https://your-frontend.vercel.app`  
**Repository**: `https://github.com/your-username/news-hub`  
**Deployed Date**: _______________  
**Deployed By**: _______________  
**Notes**: _______________

---

## 🆘 If Something Goes Wrong

1. Check GitHub Actions logs: https://github.com/your-username/repo/actions
2. Check Render logs: https://dashboard.render.com > Logs
3. Check Vercel logs: https://vercel.com/dashboard > Deployments > Logs
4. Check MongoDB status: https://cloud.mongodb.com
5. See [DEPLOYMENT_GUIDE.md#troubleshooting](DEPLOYMENT_GUIDE.md#troubleshooting)

---

**Congratulations! Your app is now in production! 🚀**

Keep monitoring and maintain security best practices.
