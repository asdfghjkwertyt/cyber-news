# 🗺️ Deployment Roadmap & Architecture

**Visual guide to understand how your production deployment works**

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        YOUR APPLICATION                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────┐              ┌──────────────────┐       │
│  │   FRONTEND       │              │     BACKEND      │       │
│  │   React App      │              │  Express Server  │       │
│  │                  │              │                  │       │
│  │  Hosted on:      │              │  Hosted on:      │       │
│  │  VERCEL ✓        │◄─────API────►│  RENDER ✓        │       │
│  │                  │   CALLS      │                  │       │
│  │  https://        │              │  https://        │       │
│  │  xxx.vercel.app  │              │  xxx.onrender.com│       │
│  │                  │              │                  │       │
│  │  Deploy key:     │              │  Deploy key:     │       │
│  │  VERCEL_TOKEN    │              │  RENDER_HOOK     │       │
│  └──────────────────┘              └──────────────────┘       │
│           ▲                                   ▲                 │
│           │                                   │                 │
│           │                                   │                 │
│           └───────────────┬───────────────────┘                 │
│                           │                                     │
│                      AUTO DEPLOYED                              │
│                      When you push                              │
│                      to main branch                             │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
         ▲
         │
         │ Source Code
         │ (you write this)
         │
    ┌────┴────┐
    │  GitHub │
    │   Repo  │ ← Your code
    └────┬────┘
         │
         │ GitHub Actions
         │ (automatic testing)
         │ (automatic deployment)
         │
    ┌────┴───────────────────────────────┐
    │  6-Stage CI/CD Pipeline             │
    │                                     │
    │  1. Test Backend (syntax check)    │
    │  2. Test Frontend (build test)     │
    │  3. Security Check (audit)         │
    │  4. Deploy to Render (if main)     │
    │  5. Deploy to Vercel (if main)     │
    │  6. Verify (health check)          │
    └─────────────────────────────────────┘
```

---

## 🚀 Deployment Flow

```
YOU COMMIT CODE
      │
      │ git push origin main
      │
      ▼
┌──────────────────────┐
│  GitHub Repository   │ ← Your code
└──────────┬───────────┘
           │ Webhook
           ▼
┌──────────────────────────────────────┐
│    GitHub Actions Workflow Starts     │
│  (.github/workflows/deploy.yml)       │
└──────────┬───────────────────────────┘
           │
           ├─ JOB 1: test-backend
           │  ├─ Check syntax
           │  └─ Verify files exist
           │
           ├─ JOB 2: test-frontend
           │  ├─ npm install
           │  ├─ npm run build
           │  └─ Verify dist/ created
           │
           ├─ JOB 3: security
           │  ├─ npm audit
           │  └─ Check for secrets
           │
           ├─ If on main branch?
           │  │
           │  ├─ JOB 4: deploy-backend
           │  │  └─ Call Render hook
           │  │
           │  └─ JOB 5: deploy-frontend
           │     └─ Call Vercel API
           │
           └─ JOB 6: verify
              ├─ Wait 30 seconds
              ├─ Check /health
              └─ Check frontend loads
                      │
                      ▼
              ┌──────────────────┐
              │  ✓ DEPLOYED!     │
              └──────────────────┘
```

---

## 🔄 How Auto-Deployment Works

### Step-by-Step

**Step 1: You Make a Change**
```bash
# Edit a file
vim frontend/src/App.jsx

# Commit and push
git add .
git commit -m "feature: add new section"
git push origin main
```

**Step 2: GitHub Gets Notification**
```
GitHub receives push notification
Checks: is this push to main?
If YES → Start workflow
If NO → Skip deploy (tests only)
```

**Step 3: Automated Tests Run**
```
✓ test-backend:   Syntax check passes
✓ test-frontend:  Build successful
✓ security:       No vulnerabilities
→ All tests passed! Proceed to deploy.
```

**Step 4: Backend Deploys to Render**
```
GitHub calls: RENDER_DEPLOY_HOOK URL
Render receives signal: "New version ready"
Render builds: npm install
Render starts: npm start
Render is LIVE in 1-2 minutes
```

**Step 5: Frontend Deploys to Vercel**
```
GitHub calls: Vercel API with token
Vercel receives: Code + environment variables
Vercel builds: npm run build (Vite)
Vercel deploys: serves dist/ folder
Vercel is LIVE in 1-2 minutes
```

**Step 6: Verify Both Services**
```
✓ Health check: backend /health responds
✓ Frontend: loads without CORS errors
✓ API calls: succeed
✓ Everything: working!
```

**Step 7: You See Your Change Live**
```
Visit: https://your-app.vercel.app
Your new feature: visible immediately!
No manual deployment needed!
```

### Total Time: 2-5 minutes from push to live!

---

## 📂 File Organization

```
/your-project/
│
├── .github/
│   └── workflows/
│       └── deploy.yml ← Controls auto-deployment
│
├── frontend/
│   ├── src/
│   ├── dist/ → Built here (Vite)
│   ├── package.json
│   └── .env → API URL
│
├── backend/
│   ├── server.js
│   ├── routes/
│   ├── controllers/
│   └── package.json
│
├── .env.production ← All production secrets template
├── vercel.json ← Vercel deployment config
├── render.yaml ← Render deployment config
│
├── DEPLOYMENT_GUIDE.md ← Follow this!
├── DEPLOYMENT_QUICK_START.md ← Or this
├── PRODUCTION_DEPLOYMENT_CHECKLIST.md ← Verify
├── PRODUCTION_MONITORING_GUIDE.md ← Monitor
└── GITHUB_ACTIONS_TROUBLESHOOTING.md ← If stuck
```

---

## 🔐 Environment Variables Flow

```
Your Local Machine:
  .env ← only for development
  ↓
GitHub Repo:
  .env.production ← TEMPLATE ONLY (no secrets!)
  ↓
GitHub Secrets:
  RENDER_DEPLOY_HOOK ← Hidden in GitHub
  VERCEL_TOKEN ← Hidden in GitHub
  VERCEL_ORG_ID ← Hidden in GitHub
  VERCEL_PROJECT_ID ← Hidden in GitHub
  ↓
Render Dashboard:
  NODE_ENV=production
  MONGODB_URI=***
  GNEWS_API_KEY=***
  JWT_SECRET=***
  PORT=10000
  ↓
  Backend receives → Can use in code!
  
Vercel Dashboard:
  VITE_API_URL=https://your-backend.onrender.com
  ↓
  Frontend receives → Can use in code!
```

### Key Rule: Never commit secrets to Git!

```
✗ WRONG:   MONGODB_URI=mongodb+srv://user:pass@...
✓ RIGHT:   MONGODB_URI=${SECRET_FROM_GITHUB}
```

---

## 🔗 Connection Between Services

```
USER BROWSER
    │
    │ https://your-app.vercel.app
    │
    ▼
┌──────────────────────┐
│  VERCEL (Frontend)   │
│  ┌────────────────┐  │
│  │ React App      │  │
│  │ (your UI)      │  │
│  └────┬───────────┘  │
│       │              │
│       │ fetch("/api/...")
│       │ (CORS request)
│       │
└───────┼──────────────┘
        │
        │ CORS Headers Check:
        │ Origin: https://your-app.vercel.app
        │ Allow-Origin: ✓ (matches CORS_ORIGINS)
        │
        ▼
┌──────────────────────┐
│  RENDER (Backend)    │
│ https://url.        │
│ onrender.com        │
│ ┌────────────────┐  │
│ │ Express Server │  │
│ │ (your API)     │  │
│ └────┬───────────┘  │
│      │              │
│      ▼              │
│ ┌────────────────┐  │
│ │ MongoDB        │  │
│ │ (your data)    │  │
│ └────────────────┘  │
│                     │
│ ┌────────────────┐  │
│ │ GNews API      │  │
│ │ (articles)     │  │
│ └────────────────┘  │
└──────────────────────┘
        ▲
        │ JSON response
        │
        ▼
┌──────────────────────┐
│  Frontend displays   │
│  articles to user    │
└──────────────────────┘
```

---

## 📊 Deployment Status at Each Stage

### Before Deployment
```
┌─────────────┐
│ In GitHub   │  Your code (only in repo)
└─────────────┘
┌─────────────┐
│ Frontend    │  Old version still live
└─────────────┘
┌─────────────┐
│ Backend     │  Old version still live
└─────────────┘
```

### During Deployment
```
┌─────────────┐
│ In GitHub   │  New code (pushed)
└─────────────┘
     ↓
  Testing...
     ↓
┌─────────────┐
│ Frontend    │  Being updated...  ⏳
└─────────────┘
┌─────────────┐
│ Backend     │  Being updated...  ⏳
└─────────────┘
```

### After Deployment
```
┌─────────────┐
│ In GitHub   │  New code (deployed)
└─────────────┘
┌─────────────┐
│ Frontend    │  New version LIVE ✓
└─────────────┘
┌─────────────┐
│ Backend     │  New version LIVE ✓
└─────────────┘
     ↓
User sees new features!
```

---

## 🎯 Decision Tree: Should This Auto-Deploy?

```
You made a commit...

Did you push to main branch?
├─ YES → DEPLOYS AUTOMATICALLY ✓
└─ NO  → Tests only, no deploy

Example:
  git push origin main       → DEPLOYS ✓
  git push origin feature/x  → NO DEPLOY (tests only)
  git push origin develop    → NO DEPLOY (tests only)

This is intentional! Keep main branch safe.
Only deploy when ready (via PR merge to main).
```

---

## 🚨 When Things Go Wrong

```
You push to main...
     │
     ▼
Tests fail!
     │
├─ Backend syntax error?
│  └─ Fix → Push again
├─ Frontend build fails?
│  └─ Fix → Push again
├─ Security issue found?
│  └─ Fix → Push again
└─ Deployment never happens
   (tests must pass first)

Good news: Your live app unchanged while fixing!
Bad news: Your changes not deployed yet.
Solution: Fix → Commit → Push → Tests pass → Auto-deploy!
```

---

## 🔄 Redeployment Options

### Option 1: Push New Commit (Recommended)
```bash
# Fix code
vim server.js

# Commit and push
git add .
git commit -m "fix: something"
git push origin main
# Auto-deployment triggers!
```

### Option 2: Re-run Workflow (GitHub UI)
```
GitHub repo > Actions tab
Click: Recent workflow run
Click: Re-run all jobs
Workflow redeploys immediately!
```

### Option 3: Manual Deploy (In Dashboard)
```
Render Dashboard:
  > Your Service
  > Click "Manual Deploy"
  
Vercel Dashboard:
  > Your Project
  > Deployments
  > Click most recent
  > Click "Redeploy"
```

---

## 📈 Real-World Timeline

### Day 1: Initial Deploy
```
10:00 AM  - Create GitHub repo
10:15 AM  - Create MongoDB Atlas cluster
10:30 AM  - Deploy backend to Render
11:00 AM  - Deploy frontend to Vercel
11:15 AM  - Test everything works
11:30 AM  - Live on https://your-app.vercel.app ✓
```

### Day 2: Bug Fix
```
2:00 PM   - User reports bug
2:05 PM   - Fix code locally
2:10 PM   - Commit: git push origin main
2:12 PM   - GitHub Actions starts tests
2:15 PM   - Tests pass
2:17 PM   - Auto-deploy to Render + Vercel
2:22 PM   - Verify fix is live
2:25 PM   - User says "it's fixed!" ✓
```

### Day 3: New Feature
```
10:00 AM  - Create feature branch
10:00-2:00 PM  - Code new feature
2:00 PM   - Push to feature branch
2:05 PM   - GitHub tests only (no deploy)
2:10 PM   - All tests pass
2:15 PM   - Create PR on GitHub
2:20 PM   - Code review + approval
2:25 PM   - Merge PR (merges to main)
2:27 PM   - GitHub Actions auto-deploy starts
2:35 PM   - Feature live on production ✓
```

---

## 🎓 Understanding Each Platform

### GitHub (Code Hosting + CI/CD)
```
Your code ← You write and push here
Tests run ← Automatic via .github/workflows/
Deployment signal ← Sent to Render and Vercel
```

### Render (Backend Hosting)
```
Node.js server ← Express app
Database ← MongoDB connection
Health status ← Monitored dashboard
Logs ← See what's happening
```

### Vercel (Frontend Hosting)
```
React app ← Vite builds to dist/
CDN ← Global edge servers
Automatic SSL ← HTTPS everywhere
Analytics ← Performance metrics
```

### MongoDB (Database)
```
News articles ← Stored here
User data ← Stored here
Backups ← Automatic daily
Atlas UI ← Manage and monitor
```

### GNews API (News Source)
```
Fresh articles ← API calls here
Rate limit ← 100 req/day free
API key ← Keep secret!
Caching ← Store locally to save calls
```

---

## ✅ Verification Checklist

After deployment, verify:

```
□ Frontend loads: https://your-app.vercel.app
□ Backend responds: https://your-app.onrender.com/health
□ No CORS errors: F12 → Console (no red errors)
□ API calls work: Check Network tab in DevTools
□ Articles display: See news on homepage
□ Search works: Try searching for articles
□ Auto-deploy works: Make small change → push → confirm deploy
```

---

## 🎯 Quick Navigation

| Need to... | Read File |
|-----------|-----------|
| Get started quickly | DEPLOYMENT_QUICK_START.md |
| Follow step-by-step | DEPLOYMENT_GUIDE.md |
| Verify everything works | PRODUCTION_DEPLOYMENT_CHECKLIST.md |
| Monitor in production | PRODUCTION_MONITORING_GUIDE.md |
| Fix deployment issues | GITHUB_ACTIONS_TROUBLESHOOTING.md |
| Understand architecture | This file (ARCHITECTURE.md) |

---

**Your app will automatically deploy on every push to main!** 🚀

Next step: Read [DEPLOYMENT_QUICK_START.md](DEPLOYMENT_QUICK_START.md)
