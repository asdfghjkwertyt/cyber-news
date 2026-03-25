const express = require('express');
const router = express.Router();
const newsController = require('../controllers/newsController');
const { requireAdminJWT } = require('../middlewares/auth');
const { routeRateLimiters, rateLimitByRole } = require('../middlewares/roleRateLimit');

router.get('/news', routeRateLimiters.public, newsController.getTechNews);
router.get('/cybersecurity', routeRateLimiters.cybersecurity, newsController.getCybersecurityNews);
router.get('/unified', routeRateLimiters.public, newsController.getUnifiedNews);
router.post('/cybersecurity/upsert', requireAdminJWT, rateLimitByRole, routeRateLimiters.adminAction, newsController.upsertCybersecurityNews);

module.exports = router;
