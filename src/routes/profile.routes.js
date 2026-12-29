const { Router } = require('express');
const { ProfileController } = require('../controllers/profile.controller');
const { requireAuth } = require('../middlewares/auth.middleware');
const { verifyCsrf } = require('../middlewares/csrf.middleware');
const { uploadDocument, uploadSingleImage } = require('../middlewares/upload.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { asyncHandler } = require('../utils/async-handler');
const { updateProfileSchema } = require('../validators/profile.validator');

const router = Router();

router.get('/profile', asyncHandler(ProfileController.getPublic));
router.get('/profile/cv-download', asyncHandler(ProfileController.getCvDownload));

router.put(
  '/admin/profile',
  requireAuth,
  verifyCsrf,
  validate({ body: updateProfileSchema }),
  asyncHandler(ProfileController.update)
);
router.post(
  '/admin/profile/photo',
  requireAuth,
  verifyCsrf,
  uploadSingleImage,
  asyncHandler(ProfileController.uploadPhoto)
);
router.post(
  '/admin/profile/cv',
  requireAuth,
  verifyCsrf,
  uploadDocument,
  asyncHandler(ProfileController.uploadCv)
);

module.exports = router;
