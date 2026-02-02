const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analytics.controller');
const { auth } = require('../middleware/auth.middleware');

// All routes require authentication
router.use(auth);

router.get('/dashboard', analyticsController.getDashboardAnalytics);
router.get('/statistics', analyticsController.getMeetingStatistics);

module.exports = router;
