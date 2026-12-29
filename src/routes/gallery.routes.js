const { Router } = require('express');
const { GalleryController } = require('../controllers/gallery.controller');
const { requireAuth } = require('../middlewares/auth.middleware');
const { verifyCsrf } = require('../middlewares/csrf.middleware');
const { uploadSingleImage } = require('../middlewares/upload.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { asyncHandler } = require('../utils/async-handler');
const { uuidParamSchema } = require('../validators/common.validator');
const { createGallerySchema, updateGallerySchema } = require('../validators/gallery.validator');

const router = Router();

router.get('/gallery', asyncHandler(GalleryController.list));

router.post(
  '/admin/gallery',
  requireAuth,
  verifyCsrf,
  uploadSingleImage,
  validate({ body: createGallerySchema }),
  asyncHandler(GalleryController.create)
);

router.put(
  '/admin/gallery/:id',
  requireAuth,
  verifyCsrf,
  validate({ params: uuidParamSchema, body: updateGallerySchema }),
  asyncHandler(GalleryController.update)
);

router.post(
  '/admin/gallery/:id/image',
  requireAuth,
  verifyCsrf,
  validate({ params: uuidParamSchema }),
  uploadSingleImage,
  asyncHandler(GalleryController.uploadImage)
);

router.delete(
  '/admin/gallery/:id',
  requireAuth,
  verifyCsrf,
  validate({ params: uuidParamSchema }),
  asyncHandler(GalleryController.remove)
);

module.exports = router;
