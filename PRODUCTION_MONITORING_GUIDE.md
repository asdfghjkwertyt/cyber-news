# 📊 Production Monitoring & Maintenance Guide

**Keep your app healthy and performant in production**

---

## 🎯 Daily Tasks (5-10 minutes)

### Morning Check (9 AM)
```bash
# 1. Visit application
https://your-app.vercel.app

# 2. Check dashboard health
echo "✓ Frontend loads"
echo "✓ No console errors (F12)"
echo "✓ Homepage displays articles"
echo "✓ Search works"

# 3. Backend health check
curl -s https://your-app.onrender.com/health | jq '.uptime'

# 4. Check deployment status
# GitHub: https://github.com/your-username/repo/actions (last run success?)
# Render: https://dashboard.render.com (status: "Live"?)
# Vercel: https://vercel.com/dashboard (status: "Ready"?)
```

### Afternoon Check (3 PM)
```bash
# 1. Monitor for errors
# Render Logs: grep "ERROR" in last 6 hours
# GitHub Actions: any failed workflows?
# Browser Console: any 5xx errors?

# 2. Check response times
# Vercel Analytics: avg response time < 500ms?
# Check if slow queries in MongoDB logs

# 3. Database size
# MongoDB Atlas Dashboard: Storage < 5GB? (free tier limit)
```

### End-of-Day Check (5 PM)
```bash
# 1. Review error logs
curl -s https://your-app.onrender.com/health | jq '.'

# 2. Check free tier usage
# Render: ~720 hrs used so far this month
# Vercel: ~50 GB bandwidth used
# MongoDB: ~500MB storage used

# 3. Any failing tests?
# GitHub Actions: all passing?
```

---

## 📅 Weekly Tasks (30 minutes, Friday)

### Performance Review
```bash
# 1. Lighthouse audit
#    - Open DevTools (F12)
#    - Lighthouse tab
#    - Generate report
#    - Target: Performance > 80, Accessibility > 90

# 2. Network performance
#    - DevTools Network tab
#    - Filter: XHR (API calls)
#    - Average response time < 500ms?
#    - Any 404s or 5xx errors?

# 3. Real User Monitoring
#    - Vercel Analytics: https://vercel.com/dashboard
#    - Avg response time?
#    - Error rate < 0.5%?
#    - Web Vitals good?
```

### Security Review
```bash
# 1. Dependency updates
cd /home/aditya/news
npm outdated

# 2. Check for vulnerabilities
npm audit

# 3. GitHub token rotation
# (If using automated tokens, rotate quarterly)

# 4. CORS configuration
#    - Still correct in Render env var?
#    - No overly permissive settings?
```

### Database Review
```bash
# 1. MongoDB Atlas Dashboard
#    - Storage usage < 4 GB? (leave 1GB buffer)
#    - CPU usage < 50%?
#    - Memory usage < 200MB?
#    - Connection count < 100?

# 2. Backup status
#    - Automated backups enabled?
#    - Last backup < 24 hours ago?
#    - Can restore from backup if needed?

# 3. Database size
#    - Articles collection > 100MB?
#    - If so, implement archival in next release
```

### Logs Analysis
```bash
# 1. Render logs (past 7 days)
#    - Any unhandled errors?
#    - Any memory leaks (rising memory)?
#    - Any database connection issues?

# 2. GitHub Actions logs
#    - All deployments successful?
#    - Average build time?
#    - Any flaky tests?

# 3. Application event logs
#    - Unusual activity patterns?
#    - Any failed API calls to GNews?
#    - Rate limit issues?
```

---

## 🔄 Bi-Weekly Tasks (15 minutes)

### Dependency Updates
```bash
cd /home/aditya/news

# Check for updates
npm outdated

# If minor/patch updates available:
npm update

# If major updates available (careful!):
# 1. Read changelog
# 2. Test locally: npm run dev
# 3. Push to feature branch
# 4. GitHub will run tests
# 5. If passing, merge to main
# 6. Monitor for issues post-deploy

# Commit
git add package-lock.json
git commit -m "chore: update dependencies"
git push origin main
```

### Uptime Check
```bash
# 1. Run synthetic tests
#    - Every 30 mins: curl /health
#    - Log response times
#    - Alert if > 5s or failing

# 2. Check Render/Vercel status pages
#    - Any ongoing incidents?
#    - Any scheduled maintenance soon?

# 3. Verify auto-recovery
#    - Does service restart cleanly?
#    - Any startup errors in logs?
```

---

## 🗓️ Monthly Tasks (1-2 hours, last Friday)

### Full System Audit
```bash
# 1. Review all environment variables
#    - Are they still correct?
#    - Any API keys expired?
#    - CORS_ORIGINS still pointing to your domain?

# 2. Test all features
#    - Homepage loads?
#    - All categories work?
#    - Search functionality?
#    - Sorting/filtering?
#    - Offline with Service Worker?

# 3. Performance baseline
#    - Run Lighthouse: save score
#    - Compare with previous month
#    - Any regression? Why?

# 4. Cost review
#    - Render: hrs used / 750 available?
#    - Vercel: bandwidth used / 100GB available?
#    - MongoDB: storage used / 5GB available?
#    - Still free? Or need upgrade?
```

### Security Audit
```bash
# 1. Code review
git log --oneline --since="1 month ago" | wc -l
# Review commits from past month

# 2. Dependency audit
npm audit --audit-level=moderate
# Fix any vulnerabilities found

# 3. Secret scan
#    - Check no secrets in logs
#    - GitHub Actions logs clean?
#    - Database logs clean?

# 4. Access review
#    - Who has GitHub access?
#    - Who has Render access?
#    - Who has Vercel access?
#    - Remove unused accounts
```

### Content Review
```bash
# 1. Article quality
#    - Old articles still relevant?
#    - Any spam/invalid content?
#    - Filters working correctly?

# 2. Data freshness
#    - Latest articles from GNews?
#    - Caching working properly?
#    - Regular cron updates?

# 3. User experience
#    - Try as new user
#    - Try on mobile
#    - Try with slow network (DevTools throttle)
#    - Try with JavaScript disabled
```

### Capacity Planning
```bash
# 1. Estimate next 3 months
#    - Expected storage growth?
#    - Expected traffic growth?
#    - Free tier still sufficient?

# 2. If approaching limits
#    - Implement data archival
#    - Upgrade to paid tier
#    - Optimize queries
#    - Add caching layer

# 3. Scaling readiness
#    - Could we handle 10x traffic?
#    - Database indexes optimized?
#    - API rate limits appropriate?
```

### Documentation Update
```bash
# 1. Review README
#    - Still accurate?
#    - Any new features documented?
#    - Setup instructions current?

# 2. Update DEPLOYMENT_GUIDE.md
#    - Add any improvements learned
#    - Update tool versions if changed
#    - Note any gotchas found

# 3. Update team runbook
#    - New troubleshooting tips?
#    - Process improvements?
#    - Emergency procedures?
```

---

## 📈 Quarterly Tasks (3-4 hours)

### Architecture Review
```bash
# 1. System design review
#    - Database schema optimal?
#    - API design efficient?
#    - Frontend component structure clean?

# 2. Performance analysis
#    - Query execution times?
#    - API response time distribution?
#    - Frontend rendering performance?

# 3. Scalability assessment
#    - Could we handle 10x daily users?
#    - What would break first?
#    - Upgrade strategy?
```

### Major Updates
```bash
# 1. Framework updates (React, Node.js)
#    - Major version upgrades?
#    - Breaking changes?
#    - Migration strategy?

# 2. Feature review
#    - What worked well?
#    - What failed?
#    - Next quarter priorities?

# 3. Infrastructure review
#    - Time to upgrade platforms?
#    - Switch providers?
#    - Docker/Kubernetes needed?
```

### Cost Optimization
```bash
# 1. Review costs
#    - Total monthly cost?
#    - Cost per active user?
#    - ROI analysis?

# 2. Cost reduction opportunities
#    - Caching more aggressively?
#    - Compress responses?
#    - Cache resources longer?
#    - CDN usage?

# 3. Upgrade decisions
#    - Stay free tier?
#    - Upgrade Render to standard?
#    - Upgrade MongoDB storage?
#    - Custom domain + SSL?
```

---

## 🚨 Incident Response

### If Service is Down

**Step 1: Immediate Response (2 min)**
```bash
# 1. Check status pages
echo "Render Status: https://status.render.com"
echo "Vercel Status: https www.vercel-status.com"

# 2. Get current status
curl -s https://your-app.onrender.com/health

# 3. Check GitHub Actions
# Is last deploy still in progress?
# Did it fail?
```

**Step 2: Investigation (5 min)**
```bash
# 1. Check service logs
# Render Dashboard > Logs > see errors
# Vercel Dashboard > Deployments > see errors

# 2. Check recent changes
git log --oneline -5

# 3. Was it working before last deploy?
# If yes: rollback
# If no: check infrastructure issues
```

**Step 3: Recovery (5-15 min)**
```bash
# Option 1: Rollback (if recent change broke it)
git revert HEAD --no-edit
git push origin main
# Wait 2-5 minutes for auto-deploy

# Option 2: Redeploy (if infrastructure issue)
# Render Dashboard > Manual Deploy
# Vercel Dashboard > Redeploy

# Option 3: Restart service (if hung)
# Render Dashboard > Service > Restart
# Vercel will auto-restart

# Verify recovery
curl https://your-app.onrender.com/health
curl https://your-app.vercel.app
```

**Step 4: Post-Incident (30 min)**
```bash
# 1. Root cause analysis
#    - What failed?
#    - Why did it fail?
#    - How do we prevent it?

# 2. Implement fix
#    - Add test coverage
#    - Improve error handling
#    - Better monitoring

# 3. Document incident
#    - When it happened
#    - What was the cause
#    - How it was fixed
#    - Prevention measures
#    - Time to resolution

# 4. Communicate to team
#    - What happened
#    - User impact
#    - Resolution
#    - Prevention plan
```

---

## 📋 Monitoring Checklist

### Daily (5 min)
- [ ] Visit app homepage
- [ ] backend health check passes
- [ ] Recent deployments successful
- [ ] No critical errors in logs

### Weekly (30 min)
- [ ] Lighthouse audit score
- [ ] No dependency vulnerabilities
- [ ] Database storage < 4GB
- [ ] Response times normal
- [ ] Error rate < 0.5%

### Monthly (2 hours)
- [ ] Full feature test
- [ ] All environment variables correct
- [ ] Security audit passed
- [ ] Capacity still sufficient
- [ ] Documentation up to date

### Quarterly (4 hours)
- [ ] Architecture review
- [ ] Major version updates assessed
- [ ] Cost optimization reviewed
- [ ] Scaling plan updated
- [ ] Team trained on new changes

---

## 📊 Key Metrics to Track

### Performance Metrics
- **Time to First Byte (TTFB)**: < 500ms
- **Largest Contentful Paint (LCP)**: < 2.5s
- **Cumulative Layout Shift (CLS)**: < 0.1
- **First Input Delay (FID)**: < 100ms

### Availability Metrics
- **Uptime**: > 99.5%
- **Error Rate**: < 0.5%
- **Recovery Time**: < 5 minutes

### Database Metrics
- **Query Time**: < 100ms
- **Connection Pool**: < 50 active
- **Storage**: < 4GB (5GB limit)

### Business Metrics
- **Active Users**: Daily/Monthly
- **Featured Articles**: Current week
- **API Response Time**: Average response time

---

## 🔔 Alert Thresholds

**Set up alerts for:**
- Memory usage > 450MB (500MB limit)
- Storage > 4.5GB (5GB limit)
- Error rate > 1%
- Response time > 2s
- Deployment failure
- Disk space critical
- CPU usage > 80%

---

## 📞 Support Resources

| Issue | Resource |
|-------|----------|
| Render Down | https://status.render.com |
| Vercel Down | https://www.vercel-status.com |
| MongoDB Down | https://status.mongodb.com |
| Deploy Failed | GitHub Actions logs |
| API Issues | GNews API docs |
| CORS Errors | DEPLOYMENT_GUIDE.md |
| Performance | Vercel Analytics |
| Errors | Render Logs + DevTools |

---

## 🎓 Learning Resources

- **Render Docs**: https://render.com/docs
- **Vercel Docs**: https://vercel.com/docs
- **MongoDB Atlas Guide**: https://www.mongodb.com/docs/atlas/
- **Express.js Guide**: https://expressjs.com/
- **React Docs**: https://react.dev/
- **GitHub Actions**: https://docs.github.com/en/actions

---

**Remember**: Proactive monitoring prevents emergencies!

*Maintenance Schedule:*
- **Daily**: 5-10 minutes
- **Weekly**: 30 minutes (Friday)
- **Monthly**: 1-2 hours (last Friday)
- **Quarterly**: 3-4 hours

Stay on top of it! 🚀
