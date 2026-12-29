const { Router } = require('express');
const { AchievementController } = require('../controllers/achievement.controller');
const { requireAuth } = require('../middlewares/auth.middleware');
const { verifyCsrf } = require('../middlewares/csrf.middleware');
const { uploadAchievementMedia } = require('../middlewares/upload.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { asyncHandler } = require('../utils/async-handler');
const { createAchievementSchema, updateAchievementSchema } = require('../validators/career.validator');
const { reorderItemsSchema, uuidParamSchema } = require('../validators/common.validator');

const router = Router();

router.get('/achievements', asyncHandler(AchievementController.list));

router.post(
  '/admin/achievements',
  requireAuth,
  verifyCsrf,
  validate({ body: createAchievementSchema }),
  asyncHandler(AchievementController.create)
);
router.patch(
  '/admin/achievements/reorder',
  requireAuth,
  verifyCsrf,
  validate({ body: reorderItemsSchema }),
  asyncHandler(AchievementController.reorder)
);
router.put(
  '/admin/achievements/:id',
  requireAuth,
  verifyCsrf,
  validate({ params: uuidParamSchema, body: updateAchievementSchema }),
  asyncHandler(AchievementController.update)
);
router.post(
  '/admin/achievements/:id/image',
  requireAuth,
  verifyCsrf,
  validate({ params: uuidParamSchema }),
  uploadAchievementMedia,
  asyncHandler(AchievementController.uploadMedia)
);
router.delete(
  '/admin/achievements/:id',
  requireAuth,
  verifyCsrf,
  validate({ params: uuidParamSchema }),
  asyncHandler(AchievementController.remove)
);

module.exports = router;
