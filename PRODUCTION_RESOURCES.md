# 🔗 Production Resources & URLs

**All the tools and links you need for deployment and monitoring**

---

## 🚀 Platform URLs

### Account Creation (Do This First)

| Service | Purpose | Sign Up URL | Get Started |
|---------|---------|------------|-------------|
| **GitHub** | Source control + CI/CD | https://github.com/signup | New repo in ~5 min |
| **MongoDB Atlas** | Database (free 5GB) | https://cloud.mongodb.com | New cluster in ~10 min |
| **Render** | Backend hosting | https://dashboard.render.com | New service in ~10 min |
| **Vercel** | Frontend hosting | https://vercel.com/signup | Import project in ~5 min |

**Total Setup Time: ~30 minutes for all accounts** ✓

---

## 📊 Dashboard URLs

### Once You've Deployed

| Platform | Purpose | URL | Frequency |
|----------|---------|-----|-----------|
| **GitHub Actions** | CI/CD logs | https://github.com/YOUR_USER/repo/actions | After each push |
| **Render Dashboard** | Backend monitoring | https://dashboard.render.com | Daily |
| **Vercel Dashboard** | Frontend monitoring | https://vercel.com/dashboard | Daily |
| **MongoDB Atlas** | Database admin | https://cloud.mongodb.com | Weekly |

---

## 🔐 Secret Management

### GitHub Secrets Setup

```
Go to:
  https://github.com/YOUR_USERNAME/REPO_NAME/settings/secrets/actions

Add 4 secrets:
  1. RENDER_DEPLOY_HOOK
     Value: https://api.render.com/deploy/... (from Render)
  
  2. VERCEL_TOKEN
     Value: vercel_xxxxxxxxxxxxxxxxxxxxxxxx (from Vercel)
  
  3. VERCEL_ORG_ID
     Value: team_xxxxx or user_xxxxx (from Vercel Settings)
  
  4. VERCEL_PROJECT_ID
     Value: prj_xxxxxxxxxxxxx (from Vercel Project Settings)
```

### Render Environment Variables

```
Go to:
  Render Dashboard > Your Service > Environment

Set variables (required):
  NODE_ENV ..................... production
  MONGODB_URI .................. mongodb+srv://user:pass@...
  GNEWS_API_KEY ................ (from https://newsapi.org)
  JWT_SECRET ................... (generate: openssl rand -hex 32)
  CORS_ORIGINS ................. https://YOUR_VERCEL_DOMAIN
  PORT ......................... 10000
```

### Vercel Environment Variables

```
Go to:
  Vercel.com > Project > Settings > Environment Variables

Set variables:
  VITE_API_URL ................. https://YOUR_RENDER_BACKEND.onrender.com
```

---

## 📚 Documentation URLs

### Local Files (In Your Project)

```
Start here:
  DEPLOYMENT_QUICK_START.md ........................... (5-10 min)
  
Then follow:
  DEPLOYMENT_GUIDE.md ................................ (30-45 min)
  
Verify with:
  PRODUCTION_DEPLOYMENT_CHECKLIST.md ................ (20-30 min)
  
For ongoing use:
  PRODUCTION_MONITORING_GUIDE.md .................... (daily/weekly)
  GITHUB_ACTIONS_TROUBLESHOOTING.md ................ (if issues)
  
Master reference:
  DEPLOYMENT_COMPLETE_REFERENCE.md ................. (quick lookup)
  ARCHITECTURE.md .................................... (understanding)
  
Final summary:
  DEPLOYMENT_FINAL_SUMMARY.md ....................... (this covers all)
```

---

## 🔗 External Resources

### Official Documentation

| Tool | Purpose | Documentation |
|------|---------|-----------------|
| **GitHub** | Git basics | https://docs.github.com |
| **GitHub Actions** | CI/CD pipeline | https://docs.github.com/en/actions |
| **Render** | Deployment | https://render.com/docs |
| **Vercel** | Frontend hosting | https://vercel.com/docs |
| **MongoDB Atlas** | Database | https://www.mongodb.com/docs/atlas |
| **Express.js** | Backend framework | https://expressjs.com |
| **React** | Frontend framework | https://react.dev |
| **Vite** | Build tool | https://vitejs.dev |
| **Node.js** | Runtime | https://nodejs.org/docs |

### Learning Resources

| Topic | Resource | URL |
|-------|----------|-----|
| **Git Manual** | Official | https://git-scm.com/book/en/v2 |
| **REST API** | General | https://restfulapi.net |
| **CORS** | MDN | https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS |
| **Environment Variables** | npm | https://www.npmjs.com/package/dotenv |
| **CI/CD** | Wikipedia | https://en.wikipedia.org/wiki/CI/CD |
| **Web Hosting** | General | https://about.gitlab.com/blog/topics/devops/ |

---

## 🔍 Status Pages

### Check If Services Are Down

| Service | Status Page | How to Check |
|---------|------------|-------------|
| **GitHub** | https://www.githubstatus.com | Check for incidents |
| **Render** | https://status.render.com | Check real-time status |
| **Vercel** | https://www.vercel-status.com | Check platform health |
| **MongoDB** | https://status.mongodb.com | Check database status |

**Use these if deployment seems broken but code is fine!**

---

## 💻 CLI Tools Reference

### Git Commands

```bash
# Clone repo
git clone https://github.com/USERNAME/REPO.git
cd REPO

# Create branch
git checkout -b feature/my-feature

# Make changes
git add .
git commit -m "feature: description"

# Push to GitHub
git push origin feature/my-feature

# Push to main (triggers deployment!)
git push origin main

# View commit history
git log --oneline
```

### npm Commands

```bash
# Install dependencies
npm install

# Run in development
npm run dev

# Build for production
npm run build

# Run in production
npm start

# Check for vulnerabilities
npm audit

# Fix vulnerabilities (when safe)
npm audit fix
```

### MongoDB Commands

```bash
# Connect to database (with URI from Atlas)
mongosh "YOUR_CONNECTION_STRING"

# List databases
show databases

# Switch database
use news_hub

# List collections
show collections

# Count articles
db.articles.countDocuments()

# See sample article
db.articles.findOne()
```

---

## 📱 API Endpoints Reference

### Your Application

```
Frontend:
  https://YOUR_APP.vercel.app        (User-facing)
  
Backend / API:
  https://YOUR_APP.onrender.com      (API base)
  https://YOUR_APP.onrender.com/health
  https://YOUR_APP.onrender.com/api/unified
  https://YOUR_APP.onrender.com/api/tech
  https://YOUR_APP.onrender.com/api/business
  https://YOUR_APP.onrender.com/api/science
  https://YOUR_APP.onrender.com/api/health-news
  
External:
  https://newsapi.org                (GNews API)
```

### Test Endpoints

```bash
# Health check
curl https://YOUR_APP.onrender.com/health

# Get articles
curl https://YOUR_APP.onrender.com/api/unified

# Test CORS
curl -H "Origin: https://YOUR_APP.vercel.app" \
     -H "Access-Control-Request-Method: GET" \
     https://YOUR_APP.onrender.com/api/unified
```

---

## 🔑 API Keys & Tokens

### Where to Get Them

| Key | Service | How to Get |
|-----|---------|-----------|
| **GNews API Key** | https://newsapi.org | Sign up > Get API Key |
| **MongoDB URI** | https://cloud.mongodb.com | Create cluster > Get connection string |
| **Vercel Token** | https://vercel.com/account/tokens | Create new token |
| **JWT Secret** | Generate locally | `openssl rand -hex 32` |
| **Render Hook** | https://dashboard.render.com | Service > Settings > Deploy Hook URL |

---

## 🚨 Emergency Contacts & Support

### When Things Go Wrong

| Issue | First Try | Then Try |
|-------|-----------|----------|
| **Workflow fails** | GitHub Actions logs | GITHUB_ACTIONS_TROUBLESHOOTING.md |
| **Backend won't deploy** | Render Dashboard logs | DEPLOYMENT_GUIDE.md |
| **Frontend won't deploy** | Vercel Dashboard logs | DEPLOYMENT_GUIDE.md |
| **CORS errors** | Check CORS_ORIGINS env var | GITHUB_ACTIONS_TROUBLESHOOTING.md |
| **Database issue** | MongoDB Atlas Dashboard | MongoDB docs |
| **API not responding** | Check GNews API status | Refresh credentials |
| **General help** | Search your error | DEPLOYMENT_COMPLETE_REFERENCE.md |

### Keep These Bookmarked

```
Personal:
  ☐ Your GitHub repo
  ☐ Your Render dashboard
  ☐ Your Vercel dashboard
  ☐ Your MongoDB Atlas cluster

Reference:
  ☐ DEPLOYMENT_QUICK_START.md
  ☐ DEPLOYMENT_GUIDE.md
  ☐ GITHUB_ACTIONS_TROUBLESHOOTING.md
  ☐ DEPLOYMENT_COMPLETE_REFERENCE.md
  
Support:
  ☐ GitHub Status: https://www.githubstatus.com
  ☐ Render Status: https://status.render.com
  ☐ Vercel Status: https://www.vercel-status.com
  ☐ MongoDB Status: https://status.mongodb.com
```

---

## 📊 Monitoring Tools

### Free Monitoring Included

| Tool | Feature | URL |
|------|---------|-----|
| **GitHub Actions** | Build logs | Your repo > Actions tab |
| **Render** | Server logs | Dashboard > Logs |
| **Render** | Metrics | Dashboard > Metrics |
| **Vercel** | Deploy logs | Dashboard > Deployments |
| **Vercel Analytics** | Performance | Dashboard > Analytics |
| **MongoDB** | Database metrics | Atlas > Metrics/Performance |

### Optional Paid Monitoring

| Tool | Purpose | Cost | Benefit |
|------|---------|------|---------|
| **Sentry** | Error tracking | Free-$99/mo | Detailed error reports |
| **DataDog** | Infrastructure | $15+/mo | Detailed metrics |
| **New Relic** | APM | Free-$99+/mo | Deep performance insight |
| **Grafana Cloud** | Monitoring | Free-$299/mo | Custom dashboards |

---

## 📋 Pre-Deployment Checklist

Before deployment, verify:

```
☐ GitHub Account: https://github.com
☐ GitHub Repo: https://github.com/YOUR_USER/YOUR_REPO
☐ MongoDB Account: https://cloud.mongodb.com
☐ Render Account: https://dashboard.render.com
☐ Vercel Account: https://vercel.com
☐ GNews API Key: https://newsapi.org
☐ Node 18 installed: `node --version` = v18.x.x
☐ npm installed: `npm --version` = v9.x.x
☐ Git installed: `git --version`
☐ All files in project (check with `ls -la`)
☐ No secrets in .git: `git log -p | grep -i key`
```

---

## 🎓 Learning Path

### Hour 1: Setup & Understanding
```
☐ Read DEPLOYMENT_QUICK_START.md (10 min)
☐ Read ARCHITECTURE.md (10 min)
☐ Skim DEPLOYMENT_GUIDE.md (10 min)
☐ Create all 4 accounts (20 min)
```

### Hour 2: Deploy Backend
```
☐ Follow DEPLOYMENT_GUIDE.md steps 1-10 (10 min)
☐ Follow DEPLOYMENT_GUIDE.md steps 11-20 (20 min)
☐ Test backend (curl health check) (5 min)
```

### Hour 3: Deploy Frontend
```
☐ Follow DEPLOYMENT_GUIDE.md steps 21-26 (20 min)
☐ Test frontend (open in browser) (5 min)
☐ Complete PRODUCTION_DEPLOYMENT_CHECKLIST.md (20 min)
```

### Ongoing: Monitor & Maintain
```
☐ Daily: PRODUCTION_MONITORING_GUIDE.md (5 min)
☐ Weekly: PRODUCTION_MONITORING_GUIDE.md (30 min)
☐ Monthly: PRODUCTION_MONITORING_GUIDE.md (1-2 hours)
☐ Issues: GITHUB_ACTIONS_TROUBLESHOOTING.md (as needed)
```

---

## 💬 Quick Links Summary

### Start Deployment
→ **[DEPLOYMENT_QUICK_START.md](DEPLOYMENT_QUICK_START.md)**

### Follow Step-by-Step
→ **[DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)**

### Understand Architecture
→ **[ARCHITECTURE.md](ARCHITECTURE.md)**

### Verify Everything
→ **[PRODUCTION_DEPLOYMENT_CHECKLIST.md](PRODUCTION_DEPLOYMENT_CHECKLIST.md)**

### Monitor Daily
→ **[PRODUCTION_MONITORING_GUIDE.md](PRODUCTION_MONITORING_GUIDE.md)**

### Fix Issues
→ **[GITHUB_ACTIONS_TROUBLESHOOTING.md](GITHUB_ACTIONS_TROUBLESHOOTING.md)**

### Master Reference
→ **[DEPLOYMENT_COMPLETE_REFERENCE.md](DEPLOYMENT_COMPLETE_REFERENCE.md)**

### This File (All URLs)
→ **[PRODUCTION_RESOURCES.md](PRODUCTION_RESOURCES.md)**

---

## 🔑 Critical Information to Save

### Your Personal URLs (Fill These In!)

```
GitHub Repository:
  https://github.com/YOUR_USERNAME/repo

Frontend URL (after deploy):
  https://YOUR_APP.vercel.app

Backend URL (after deploy):
  https://YOUR_APP.onrender.com

MongoDB URI:
  mongodb+srv://USERNAME:PASSWORD@cluster...

GNews API Key:
  (KEEP SECRET - never share)

Render Deploy Hook:
  (KEEP SECRET - stored in GitHub)

Vercel Token:
  (KEEP SECRET - stored in GitHub)
```

**Keep this secure! Preferably in a password manager.**

---

## 📞 Support Process

If you get stuck:

1. **Read the relevant guide** based on your issue
2. **Google the error message** (most issues are documented)
3. **Check status pages** (is the platform down?)
4. **Review troubleshooting guide** specific to your issue
5. **Ask on Stack Overflow** (tag: github-actions, render, vercel)

---

## ✅ You're Ready!

All resources are listed above. All guides are in your project folder. All platforms are free to use.

**Next step:** Go to [DEPLOYMENT_QUICK_START.md](DEPLOYMENT_QUICK_START.md) and deploy!

---

*Production Resources & URLs Guide*  
*Everything you need for successful deployment*
