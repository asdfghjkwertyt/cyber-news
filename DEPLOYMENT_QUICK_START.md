# 🚀 Quick Deployment Reference

**Start here for fast deployment!**

---

## 🏃 5-Minute Deployment Summary

### Step 1: Prepare Code (5 min)
```bash
cd /home/aditya/news

# Initialize Git
git init
git add .
git commit -m "Initial commit: News Hub app"

# Create repo on GitHub (https://github.com/new)
git remote add origin https://github.com/YOUR_USERNAME/news-hub.git
git branch -M main
git push -u origin main
```

### Step 2: Setup Backend on Render (10 min)
1. Go to https://render.com
2. New → Web Service
3. Connect GitHub repository
4. Set Build: `npm install`
5. Set Start: `npm start`
6. Add Environment Variables:
   - `NODE_ENV`: `production`
   - `MONGODB_URI`: Your MongoDB Atlas connection string
   - `GNEWS_API_KEY`: Your API key
   - `JWT_SECRET`: `openssl rand -hex 32`
   - `CORS_ORIGINS`: `https://your-frontend.vercel.app`
   - `PORT`: `10000`
7. Deploy
8. Copy Deploy Hook URL → GitHub Secrets as `RENDER_DEPLOY_HOOK`

### Step 3: Setup Frontend on Vercel (10 min)
1. Go to https://vercel.com
2. Import project from GitHub
3. Set Build Command: `npm run build`
4. Set Root: `frontend`
5. Add Environment: `VITE_API_URL=https://your-render-backend.onrender.com`
6. Deploy
7. Get Project ID & Token → GitHub Secrets

### Step 4: Setup GitHub Secrets (5 min)
Add to GitHub Repo > Settings > Secrets:
- `RENDER_DEPLOY_HOOK`
- `VERCEL_TOKEN`
- `VERCEL_ORG_ID`
- `VERCEL_PROJECT_ID`

### Step 5: Add GitHub Actions (5 min)
File `.github/workflows/deploy.yml` already created (in project)

### Done! ✅
- Push code to main → auto-deploys
- Frontend: https://your-app.vercel.app
- Backend: https://your-app.onrender.com

---

## 🔗 Important Links

| Service | Purpose | URL |
|---------|---------|-----|
| GitHub | Version Control | https://github.com/your-username/repo |
| Render Dashboard | Backend Monitoring | https://dashboard.render.com |
| Vercel Dashboard | Frontend Monitoring | https://vercel.com/dashboard |
| MongoDB Atlas | Database | https://cloud.mongodb.com |
| GitHub Actions | Deployment Log | https://github.com/your-username/repo/actions |

---

## 📋 GitHub Secrets Checklist

Add these to `GitHub Settings > Secrets > Actions`:

```
RENDER_DEPLOY_HOOK        = https://api.render.com/deploy/...
VERCEL_TOKEN              = vercel_xxxxxxxxxxxxxxx
VERCEL_ORG_ID             = team_xxxxx or user_xxxxx
VERCEL_PROJECT_ID         = prj_xxxxx
MONGODB_URI               = mongodb+srv://user:pass@...
GNEWS_API_KEY             = your-api-key
JWT_SECRET                = random-hex-string-here
```

---

## 🚀 How Auto-Deployment Works

1. **You push to GitHub**:
   ```bash
   git add .
   git commit -m "Feature: Add something"
   git push origin main
   ```

2. **GitHub Actions runs**:
   - Tests backend code
   - Tests frontend build
   - Checks for secrets in code

3. **If tests pass**:
   - Sends signal to Render (via RENDER_DEPLOY_HOOK)
   - Sends signal to Vercel (via VERCEL_TOKEN)
   - Both services rebuild and deploy

4. **Deployment completes**:
   - Backend updated at https://your-app.onrender.com
   - Frontend updated at https://your-app.vercel.app
   - Takes 2-5 minutes total

5. **Monitor**:
   - GitHub Actions: https://github.com/your-username/repo/actions
   - Render: https://dashboard.render.com
   - Vercel: https://vercel.com/dashboard

---

## ⚙️ Environment Variables Reference

### Render (Backend)
```
NODE_ENV=production
PORT=10000
MONGODB_URI=mongodb+srv://...
GNEWS_API_KEY=xxxx
JWT_SECRET=xxxx
CORS_ORIGINS=https://your-app.vercel.app
CRON_SCHEDULE=*/30 * * * *
NEWS_TTL_DAYS=7
LOG_LEVEL=info
```

### Vercel (Frontend)
```
VITE_API_URL=https://your-app.onrender.com
```

---

## 🧪 Quick Tests

### Test Backend
```bash
# Health check
curl https://your-app.onrender.com/health

# Get articles
curl https://your-app.onrender.com/api/tech

# Expected: JSON response
```

### Test Frontend
```bash
# Just visit in browser
https://your-app.vercel.app

# Should load homepage with articles
```

### Test Connection
```bash
# In browser console (F12)
fetch('https://your-app.onrender.com/api/unified')
  .then(r => r.json())
  .then(d => console.log(d))
```

---

## 🔍 Troubleshooting

### "Service not deployed"
- Check Render/Vercel dashboard for errors
- Review build logs
- Verify environment variables

### "CORS errors"
- Update `CORS_ORIGINS` in Render
- Include full Vercel domain: `https://xxx.vercel.app`
- Restart service

### "API not responding"
- Check MongoDB connection string
- Verify GNews API key is valid
- Check Render service is "Live"

### "Auto-deploy not working"
- Verify GitHub Secrets exist
- Run Actions manually: GitHub > Actions > Run Workflow
- Check `.github/workflows/deploy.yml` exists

---

## 📊 Monitoring URLs

**Check deployment status**:
- Render: https://dashboard.render.com
- Vercel: https://vercel.com/dashboard

**View deployment logs**:
- GitHub Actions: https://github.com/YOUR_USERNAME/repo/actions
- Render Logs: Dashboard > Service > Logs
- Vercel Logs: Dashboard > Deployments

**Performance monitoring**:
- Vercel Analytics: vercel.com dashboard > Analytics
- Chrome Lighthouse: DevTools > Lighthouse > Analyze

**Error tracking**:
- Render Logs: Look for "ERROR" level logs
- Check request IDs in logs for correlating errors

---

## 💰 Cost Check (Free Tier)

| Service | Free Limit | Usage |
|---------|-----------|-------|
| Render | 750 hrs/mo free | Always on = 720 hrs ✓ |
| Vercel | 100GB bandwidth | ~10-50GB typical ✓ |
| MongoDB | 5GB storage | ~500MB typical ✓ |
| GNews API | 100 req/day | ~50 cached req ✓ |
| GitHub Actions | 2,000 min/mo | ~50 min deployments ✓ |
| **Total** | **Mostly Free** | **Great for startups!** |

---

## 🔐 Security Checklist

- [ ] No secrets in code (check with `git log -p`)
- [ ] All secrets in environment variables only
- [ ] GNews API key never logged
- [ ] JWT_SECRET is strong (32+ chars)
- [ ] CORS_ORIGINS set to your domain only
- [ ] HTTPS enabled (automatic on Render/Vercel)
- [ ] Rate limiting active (100 req/min)
- [ ] Database password in env only
- [ ] No admin credentials for MongoDB
- [ ] Logs don't contain sensitive data

---

## 📝 After Deployment

**1. Share with team**:
```
Frontend: https://your-app.vercel.app
Backend API: https://your-app.onrender.com
GitHub: https://github.com/your-username/news-hub
```

**2. Monitor first day**:
- Check error logs every 2 hours
- Monitor performance
- Verify auto-deployment works

**3. Set up alerts**:
- Error spike alert
- Downtime alert
- Storage limit alert

**4. Document**:
- Add deployment notes to README
- Document any custom setup
- Create runbook for team

---

## ✅ Verification Checklist

Before considering deployment complete:

- [ ] Frontend loads at HTTPS
- [ ] Backend responds to /health
- [ ] Articles display on homepage
- [ ] Search functionality works
- [ ] API calls succeed (check Network tab)
- [ ] Auto-deployment triggers on push
- [ ] Logs visible in dashboards
- [ ] Performance score > 80 (Lighthouse)

---

## 🚨 Emergency Contacts

**Something broken?**
1. Check GitHub Actions for build errors
2. Check Render logs for runtime errors
3. Check browser console (F12)
4. Review [DEPLOYMENT_GUIDE.md#troubleshooting](DEPLOYMENT_GUIDE.md)

**Quick rollback**:
```bash
# If latest commit broke something
git revert HEAD
git push origin main
# Auto-deployment redeploys previous version
```

---

**Questions?** See [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) for detailed instructions.

**Ready to deploy?** Start with Step 1 above!

---

*Deployment Quick Reference*  
*For complete guide, see DEPLOYMENT_GUIDE.md*
