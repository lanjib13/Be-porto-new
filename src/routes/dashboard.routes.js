const { Router } = require('express');
const { DashboardController } = require('../controllers/dashboard.controller');
const { requireAuth } = require('../middlewares/auth.middleware');
const { asyncHandler } = require('../utils/async-handler');

const router = Router();

router.get('/admin/dashboard/stats', requireAuth, asyncHandler(DashboardController.getStats));
router.get(
  '/admin/dashboard/recent-projects',
  requireAuth,
  asyncHandler(DashboardController.getRecentProjects)
);
router.get(
  '/admin/dashboard/recent-messages',
  requireAuth,
  asyncHandler(DashboardController.getRecentMessages)
);

module.exports = router;
