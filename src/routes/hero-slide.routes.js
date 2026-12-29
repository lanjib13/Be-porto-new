const { Router } = require('express');
const { HeroSlideController } = require('../controllers/hero-slide.controller');
const { requireAuth } = require('../middlewares/auth.middleware');
const { verifyCsrf } = require('../middlewares/csrf.middleware');
const { uploadSingleImage } = require('../middlewares/upload.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { asyncHandler } = require('../utils/async-handler');
const { uuidParamSchema } = require('../validators/common.validator');
const {
  createHeroSlideSchema,
  updateHeroSlideSchema,
} = require('../validators/hero-slide.validator');

const router = Router();

router.get('/hero-slides', asyncHandler(HeroSlideController.listPublic));

router.get('/admin/hero-slides', requireAuth, asyncHandler(HeroSlideController.listAdmin));

router.post(
  '/admin/hero-slides',
  requireAuth,
  verifyCsrf,
  uploadSingleImage,
  validate({ body: createHeroSlideSchema }),
  asyncHandler(HeroSlideController.create)
);

router.put(
  '/admin/hero-slides/:id',
  requireAuth,
  verifyCsrf,
  validate({ params: uuidParamSchema, body: updateHeroSlideSchema }),
  asyncHandler(HeroSlideController.update)
);

router.post(
  '/admin/hero-slides/:id/image',
  requireAuth,
  verifyCsrf,
  validate({ params: uuidParamSchema }),
  uploadSingleImage,
  asyncHandler(HeroSlideController.uploadImage)
);

router.delete(
  '/admin/hero-slides/:id',
  requireAuth,
  verifyCsrf,
  validate({ params: uuidParamSchema }),
  asyncHandler(HeroSlideController.remove)
);

module.exports = router;
