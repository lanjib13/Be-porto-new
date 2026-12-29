const { Router } = require('express');
const { SettingController } = require('../controllers/setting.controller');
const { requireAuth } = require('../middlewares/auth.middleware');
const { verifyCsrf } = require('../middlewares/csrf.middleware');
const { uploadSingleImage } = require('../middlewares/upload.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { asyncHandler } = require('../utils/async-handler');
const { updateSettingsSchema } = require('../validators/contact-setting.validator');

const router = Router();

router.get('/settings', asyncHandler(SettingController.getPublic));

router.put(
  '/admin/settings',
  requireAuth,
  verifyCsrf,
  validate({ body: updateSettingsSchema }),
  asyncHandler(SettingController.update)
);
router.post(
  '/admin/settings/favicon',
  requireAuth,
  verifyCsrf,
  uploadSingleImage,
  asyncHandler(SettingController.uploadFavicon)
);
router.post(
  '/admin/settings/hero-bg',
  requireAuth,
  verifyCsrf,
  uploadSingleImage,
  asyncHandler(SettingController.uploadHeroBackground)
);

module.exports = router;
