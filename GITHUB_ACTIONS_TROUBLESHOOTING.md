# 🔧 GitHub Actions Troubleshooting Guide

**Fix auto-deployment issues and CI/CD pipeline problems**

---

## 🎯 Quick Diagnosis

### Check if workflow is running
```bash
# 1. Go to GitHub repo
# https://github.com/YOUR_USERNAME/repo

# 2. Click "Actions" tab

# 3. Look for recent workflow runs
#    - ✓ Green = Success
#    - ✗ Red = Failed
#    - ⏳ Yellow = Running

# 4. Click on failed run to see details
```

### Most Common Issues

| Symptom | Cause | Solution |
|---------|-------|----------|
| Workflow won't run | Not on main branch | Switch to main: `git switch main` |
| Tests fail locally but pass in Actions | Different env vars | Check `.env.production` vs local `.env` |
| Deploy fails silently | Secrets missing | GitHub > Settings > Secrets: verify all 4 exist |
| Render not deploying | Deploy hook invalid | Get new hook URL from Render, update GitHub secret |
| Vercel not deploying | Token expired | Generate new token in Vercel account |

---

## 📝 Workflow Structure

Our `.github/workflows/deploy.yml` has 6 jobs in order:

```
┌─────────────────────────────────────┐
│ 1. test-backend (always runs)       │
│    - Checks syntax                  │
│    - Verifies files exist           │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│ 2. test-frontend (always runs)      │
│    - npm install                    │
│    - npm run build                  │
│    - Verify dist/ exists            │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│ 3. security (always runs)           │
│    - npm audit                      │
│    - grep for secrets               │
│    - Non-blocking (continues if fail)
└────────────┬────────────────────────┘
             │
             ├─ On main branch?
             ├─ (other branches skip deploy)
             │
             ▼
┌─────────────────────────────────────┐
│ 4. deploy-backend (only main)       │
│    - Show env info                  │
│    - Call Render hook               │
│    - Check response                 │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│ 5. deploy-frontend (only main)      │
│    - Install Vercel CLI             │
│    - Deploy via Vercel              │
│    - Get deployment URL             │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│ 6. verify (after deploy)            │
│    - Wait 30 seconds                │
│    - Check /health endpoint         │
│    - Check frontend loads           │
│    - Non-blocking                   │
└─────────────────────────────────────┘
```

---

## 🔴 Red Flag - Workflow Failed

### Step 1: Find the error
```bash
# 1. GitHub repo > Actions tab
# 2. Click most recent workflow run
# 3. Click job that failed (red X)
# 4. Expand failed step to see error
```

### Step 2: Match error to solution below
Look for your error message and follow the fix

---

## 🐛 Common Errors & Fixes

### Error: "Node version required"
```bash
# GitHub Actions uses Node 18
# But your local machine might use Node 16

# Check version:
node --version  # Expected: v18.x.x

# Fix: Install Node 18
#      Visit https://nodejs.org/
#      Download LTS version
#      Install and verify
```

### Error: "Secret RENDER_DEPLOY_HOOK not found"
```bash
# 1. GitHub Settings > Secrets > Actions
# 2. Click "New repository secret"
# 3. Name: RENDER_DEPLOY_HOOK
# 4. Value: https://api.render.com/deploy/... (from Render)
# 5. Click "Add secret"

# Verify:
# 1. Run workflow again
# 2. Watch for "RENDER_DEPLOY_HOOK" in logs
#    (should be *** to hide secret)
```

### Error: "npm ERR! code ENOENT"
```bash
# File not found error during npm install

# Causes:
# 1. package.json missing or corrupted
# 2. node_modules excluded but referenced

# Fix:
cd /home/aditya/news
git status  # Check for modified/deleted files

# If package.json damaged:
git checkout HEAD -- package.json package-lock.json
git add . && git commit -m "restore package files"
git push origin main
```

### Error: "ERR! Invalid JSON from npm registry"
```bash
# npm registry is down or rate limit hit

# Check:
curl https://registry.npmjs.org/express

# If returns error, wait 5 minutes

# Fix:
# 1. Click "Re-run all jobs" in GitHub Actions
# 2. Wait for retry (npm registry often recovers)
```

### Error: "Vercel project not found"
```bash
# VITE_API_URL or VERCEL_PROJECT_ID incorrect

# Fix:
# 1. Get correct project ID:
#    https://vercel.com/dashboard
#    Project Settings > Environment Variables
#    Look for VERCEL_ORG_ID and VERCEL_PROJECT_ID

# 2. GitHub Settings > Secrets > Actions
#    Update: VERCEL_ORG_ID
#    Update: VERCEL_PROJECT_ID

# 3. Re-run workflow
```

### Error: "401 Unauthorized from Render"
```bash
# RENDER_DEPLOY_HOOK invalid or expired

# Fix:
# 1. Go to Render Dashboard
# 2. Select service
# 3. Settings > Deploy Hook (bottom)
# 4. Copy URL
# 5. GitHub Settings > Secrets > Actions
#    Update: RENDER_DEPLOY_HOOK (paste new URL)
# 6. Re-run workflow
```

### Error: "CORS policy: No 'Access-Control-Allow-Origin' header"
```bash
# Frontend can't reach backend

# Causes:
# 1. CORS_ORIGINS in Render missing Vercel URL
# 2. Render service not running
# 3. Network issue

# Fix:
# 1. Render Dashboard > Environment
#    CORS_ORIGINS should include: https://xxx.vercel.app
# 2. Wait for Render to restart (1-2 min)
# 3. Test: curl -H "Origin: https://xxx.vercel.app" backend-url
```

### Error: "Cannot find module" in test
```bash
# Dependency needed but not in package.json

# Shows as:
# npm notice missing: some-package

# Fix option 1 (add dependency):
npm install some-package
npm install --save-dev some-package  # if dev only
git add package.json package-lock.json
git commit -m "add dependency"
git push origin main

# Fix option 2 (remove unused import):
# Edit file that imports missing package
# Remove or comment out import
git add .
git commit -m "remove unused dependency"
git push origin main
```

### Error: "npm audit found vulnerabilities"
```bash
# Security issue in dependencies

# The message shows:
# npm ERR! Vulnerabilities found
# npm ERR! Run `npm audit fix` to fix them
# npm ERR! Run `npm audit` for details

# Can be non-blocking (audit continues)

# Fix:
cd /home/aditya/news
npm audit fix
git add package-lock.json
git commit -m "fix: resolve npm audit vulnerabilities"
git push origin main

# Or if some can't auto-fix:
npm audit  # Read details
# Manually update vulnerable packages in package.json
npm install
git add package.json package-lock.json
git commit -m "chore: update vulnerable dependencies"
git push origin main
```

### Error: "Returned non-zero exit code: 1"
```bash
# A command in the workflow failed

# Check:
# 1. Which step failed?
# 2. What was the command?
# 3. What was the error output?

# Common causes:
# - npm install failed (network)
# - npm run build failed (syntax error)
# - health check failed (service down)

# Fix:
# 1. Test locally:
npm install
npm run build
npm start

# 2. If error found:
#    - Fix code
#    - Commit and push
#    - Workflow retries

# 3. If network issue:
#    - Click "Re-run jobs" in GitHub Actions
#    - Usually succeeds on retry
```

### Error: "health check failed"
```bash
# Workflow can't reach deployed backend

# Possible causes:
# 1. Backend still deploying
# 2. Backend IP blocked
# 3. Health endpoint changed
# 4. Firewall issue

# Check:
# 1. Visit manually:
curl https://your-backend.onrender.com/health

# 2. If 404, endpoint renamed/removed
#    - Check server.js for /health route
#    - Add if missing:
       app.get('/health', (req, res) => {
         res.json({ status: 'ok', uptime: process.uptime() });
       });

# 3. If timeout:
#    - Wait 2 minutes for Render to start
#    - Click "Re-run jobs" in GitHub Actions
```

---

## 🔍 Debugging Guide

### How to read GitHub Actions logs

1. **Go to Actions tab**
   ```
   GitHub repo > Actions > Latest run > Click job name
   ```

2. **Expand steps**
   ```
   Click "▶" to expand each step
   Look for red text = error
   ```

3. **Understand log output**
   ```
   ✓ Green = Success
   ✗ Red = Error
   ⚠️ Yellow = Warning (may continue)
   ⏳ Spinner = Running
   ```

4. **Common sections in logs**
   ```
   [Setup node]         - Installing Node
   [npm ci]            - Installing dependencies
   [npm run build]     - Building project
   [npm audit]         - Security check
   [Curl webhook]      - Triggering deploy
   [Health check]      - Verifying service
   ```

### Search for clues
Looking at failed logs? Search for:
- `error:` - Describes what went wrong
- `ENOENT` - File not found
- `EACCES` - Permission denied
- `404` - Not found
- `500` - Server error
- `Exit code` - Command failed

### Re-run a failed workflow
```bash
# Method 1: GitHub UI
# 1. GitHub repo > Actions
# 2. Click failed workflow run
# 3. Click "Re-run all jobs" (top right)
# 4. Confirm

# Method 2: GitHub CLI
gh workflow run deploy.yml -r main

# Method 3: Push empty commit
git commit --allow-empty -m "trigger workflow"
git push origin main
```

---

## 🔐 Secrets Troubleshooting

### Verify all secrets exist
```bash
# Go to: GitHub > Settings > Secrets > Actions

# You should have:
□ RENDER_DEPLOY_HOOK
□ VERCEL_TOKEN
□ VERCEL_ORG_ID
□ VERCEL_PROJECT_ID

# If any missing:
# 1. Click "New repository secret"
# 2. Enter name and value
# 3. Click "Add secret"
```

### Get values for secrets

**RENDER_DEPLOY_HOOK**:
```
1. Render Dashboard > Services > Your service
2. Settings (scroll down) > Deploy Hook
3. Copy URL: https://api.render.com/deploy/...
4. GitHub Secrets: RENDER_DEPLOY_HOOK = paste URL
```

**VERCEL_TOKEN**:
```
1. Vercel Dashboard > Profile (bottom left)
2. Settings > Tokens
3. Generate: Create Token
4. Copy token
5. GitHub Secrets: VERCEL_TOKEN = paste token
```

**VERCEL_ORG_ID**:
```
1. Vercel Dashboard > Team/User Settings
2. Look for ORG ID or TEAM ID
3. Copy value (usually team_xxxx or user_xxxx)
4. GitHub Secrets: VERCEL_ORG_ID = paste ID
```

**VERCEL_PROJECT_ID**:
```
1. Vercel Dashboard > Click your project
2. Project Settings (bottom left)
3. Look for Project ID
4. Copy value (usually prj_xxxx)
5. GitHub Secrets: VERCEL_PROJECT_ID = paste ID
```

### Test secrets work
```bash
# Run a test workflow to verify secrets are picked up

# 1. GitHub > Actions
# 2. Click "deploy.yml" workflow
# 3. Click "Run workflow" dropdown
# 4. Select branch: main
# 5. Click "Run workflow"
# 6. Watch logs for:
#    "Curl webhook" step should show:
#    "✓ Render deploy initiated" or
#    "✗ 401 Unauthorized" (means secret wrong)
```

---

## 🌳 Branch Strategy

### What branches trigger workflows?

**Current setup only deploys from `main`**

```bash
# Deploy jobs only run on push to main:
if: github.ref == 'refs/heads/main'

# This means:
# ✓ Push to main    = Deploy to production
# ✗ Push to feature = Skip deploy (test only)
# ✗ Push to develop = Skip deploy (test only)
```

### Recommended workflow

```bash
# 1. Create feature branch
git checkout -b feature/add-search

# 2. Make changes
# 3. Commit
git add .
git commit -m "feature: add search"

# 4. Push (tests run, no deploy)
git push origin feature/add-search

# 5. Create Pull Request on GitHub
# GitHub > Pull requests > New

# 6. If tests pass, merge to main
# GitHub > Pull requests > Merge

# 7. Main deployment triggers automatically
```

### Override deploy on main
```bash
# If you pushed to main by mistake and want to deploy anyway:

# Method 1: Workflow dispatch
# GitHub > Actions > deploy.yml > Run workflow

# Method 2: Re-run jobs
# GitHub > Actions > Latest run > Re-run all jobs

# Method 3: Empty commit
git commit --allow-empty -m "trigger deploy"
git push origin main
```

---

## 📊 Monitoring Workflow Health

### Track key metrics
```bash
# 1. Workflow success rate
#    GitHub > Actions > All workflows
#    Should be > 95% success

# 2. Average run time
#    Should be < 5 minutes total

# 3. Deployment frequency
#    Should match your push schedule

# 4. Time to deployment
#    Check timestamp of last successful run
```

### Set up notifications
```bash
# GitHub allows email notifications on:
# - Workflow failure
# - Workflow passing (optional)

# Settings:
# GitHub > Settings > Notifications
# Enable: "All Workflow runs and related notifications"
```

---

## 🚨 If Workflow is Stuck

### Hanging deployment
```bash
# If workflow stays in "In progress" for > 10 min:

# 1. GitHub > Actions > Click running workflow
# 2. Click "Cancel workflow run" (top right)
# 3. Wait 30 seconds
# 4. Try again:
git commit --allow-empty -m "retry deploy"
git push origin main
```

### Force restart
```bash
# If stuck at a particular step:

# 1. Open workflow YAML:
.github/workflows/deploy.yml

# 2. Find stuck step
# 3. Add timeout:
timeout-minutes: 5

# 4. Commit and push to trigger
git add . && git commit -m "fix: add timeout" && git push origin main
```

---

## 🧪 Testing Workflow Locally

### Test workflow syntax
```bash
# Install act (runs workflows locally)
# https://github.com/nektos/act

# macOS:
brew install act

# Linux:
curl https://raw.githubusercontent.com/nektos/act/master/install.sh | bash

# Test workflow:
act -j test-backend -l
act -j test-frontend -l

# Run full workflow:
act --secret RENDER_DEPLOY_HOOK=test -l
```

### Check Node and npm versions
```bash
# Workflows use Node 18
# Check your local versions:

node --version      # Should be v18.x.x
npm --version       # Should be 9.x.x

# If different:
# Install Node 18 LTS from nodejs.org
# npm updates automatically
```

---

## 📈 Workflow Performance Optimization

### Reduce build time
```bash
# Current average: ~3-5 minutes

# Time breakdown:
# - Checkout: 30s
# - Setup Node: 20s
# - npm install: 60s (can be slow)
# - npm run build: 30s
# - deploy-backend: 20s
# - deploy-frontend: 60s
# - health check: 20s

# To speed up:
# 1. Cache node_modules
#    ✓ Already done in deploy.yml

# 2. Parallel jobs
#    ✓ test-backend and test-frontend run parallel

# 3. Skip tests on tag
#    Not needed for this app
```

### Monitor performance
```bash
# GitHub > Actions > deploy.yml

# Look at execution times:
- Fastest deployment: < 3 minutes
- Normal deployment: 3-5 minutes
- Slow deployment: > 5 minutes

# If slow:
1. Check network (npm registry loading?)
2. Check Render/Vercel status
3. Check GitHub Actions status
```

---

## 🎯 Workflow Best Practices

### Do's ✓
- ✓ Always test on feature branch first
- ✓ Use meaningful commit messages
- ✓ Push to main only when ready
- ✓ Monitor Actions after deploy
- ✓ Keep secrets safe (never log them)
- ✓ Review failing workflow logs

### Don'ts ✗
- ✗ Don't force push to main
- ✗ Don't commit secrets
- ✗ Don't manually edit workflow during run
- ✗ Don't ignore workflow failures
- ✗ Don't test on main branch
- ✗ Don't share secret values

---

## 📞 Getting Help

**Workflow not working?**

1. Check GitHub Actions logs (detailed error there)
2. Look for your error above
3. Follow the fix
4. Check verification steps

**Still stuck?**

1. Check .github/workflows/deploy.yml syntax
2. Verify all 4 secrets exist
3. Check branch is "main"
4. Try: Re-run workflow from GitHub UI
5. Check Render/Vercel status pages for outages

**Know the issue but need details?**
- Read DEPLOYMENT_GUIDE.md
- Check Render/Vercel documentation
- Search GitHub Actions documentation

---

## ✅ Workflow Health Checklist

- [ ] All 4 secrets added to GitHub
- [ ] Workflow file exists: `.github/workflows/deploy.yml`
- [ ] Test jobs passing
- [ ] Deploy jobs only on main branch
- [ ] Health check passing
- [ ] Both Render and Vercel Dashboards show "Live"
- [ ] Frontend loads without CORS errors
- [ ] API calls succeed
- [ ] Recent deployments < 5 minutes old

---

**Deployment running smoothly?** 🎉

Monitor it with: [PRODUCTION_MONITORING_GUIDE.md](PRODUCTION_MONITORING_GUIDE.md)

---

*GitHub Actions Troubleshooting Guide*  
*For deployment assistance, see DEPLOYMENT_GUIDE.md*
