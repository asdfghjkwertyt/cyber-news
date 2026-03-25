const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const newsController = require('../controllers/newsController');
const { requireAdminJWT } = require('../middlewares/auth');
const { rateLimitByRole, routeRateLimiters } = require('../middlewares/roleRateLimit');

router.post('/login', routeRateLimiters.public, authController.login);
router.post('/create', routeRateLimiters.adminAction, authController.createAdmin);
router.post('/refresh', routeRateLimiters.public, authController.refresh);
router.post('/logout', requireAdminJWT, rateLimitByRole, authController.logout);
router.get('/cron-status', requireAdminJWT, rateLimitByRole, routeRateLimiters.adminAction, newsController.getCronStatus);
router.post('/cron-run', requireAdminJWT, rateLimitByRole, routeRateLimiters.adminAction, newsController.triggerCronNow);
router.get('/cron-history', requireAdminJWT, rateLimitByRole, routeRateLimiters.adminAction, newsController.getCronHistory);

module.exports = router;
