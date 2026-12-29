const { Router } = require('express');
const { SocialLinkController } = require('../controllers/social-link.controller');
const { requireAuth } = require('../middlewares/auth.middleware');
const { verifyCsrf } = require('../middlewares/csrf.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { asyncHandler } = require('../utils/async-handler');
const { reorderItemsSchema, uuidParamSchema } = require('../validators/common.validator');
const { createSocialLinkSchema, updateSocialLinkSchema } = require('../validators/taxonomy.validator');

const router = Router();

router.get('/social-links', asyncHandler(SocialLinkController.list));

router.post(
  '/admin/social-links',
  requireAuth,
  verifyCsrf,
  validate({ body: createSocialLinkSchema }),
  asyncHandler(SocialLinkController.create)
);
router.patch(
  '/admin/social-links/reorder',
  requireAuth,
  verifyCsrf,
  validate({ body: reorderItemsSchema }),
  asyncHandler(SocialLinkController.reorder)
);
router.put(
  '/admin/social-links/:id',
  requireAuth,
  verifyCsrf,
  validate({ params: uuidParamSchema, body: updateSocialLinkSchema }),
  asyncHandler(SocialLinkController.update)
);
router.delete(
  '/admin/social-links/:id',
  requireAuth,
  verifyCsrf,
  validate({ params: uuidParamSchema }),
  asyncHandler(SocialLinkController.remove)
);

module.exports = router;
