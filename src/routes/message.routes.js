const { Router } = require('express');
const { MessageController } = require('../controllers/message.controller');
const { requireAuth } = require('../middlewares/auth.middleware');
const { verifyCsrf } = require('../middlewares/csrf.middleware');
const { contactRateLimiter } = require('../middlewares/rate-limit.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { asyncHandler } = require('../utils/async-handler');
const { uuidParamSchema } = require('../validators/common.validator');
const {
  adminMessagesQuerySchema,
  createContactMessageSchema,
  updateMessageStatusSchema,
} = require('../validators/contact-setting.validator');

const router = Router();

router.post(
  '/contact',
  contactRateLimiter,
  validate({ body: createContactMessageSchema }),
  asyncHandler(MessageController.submitContact)
);

router.get(
  '/admin/messages',
  requireAuth,
  validate({ query: adminMessagesQuerySchema }),
  asyncHandler(MessageController.listAdmin)
);
router.get(
  '/admin/messages/:id',
  requireAuth,
  validate({ params: uuidParamSchema }),
  asyncHandler(MessageController.getById)
);
router.patch(
  '/admin/messages/:id/status',
  requireAuth,
  verifyCsrf,
  validate({ params: uuidParamSchema, body: updateMessageStatusSchema }),
  asyncHandler(MessageController.updateStatus)
);
router.delete(
  '/admin/messages/:id',
  requireAuth,
  verifyCsrf,
  validate({ params: uuidParamSchema }),
  asyncHandler(MessageController.remove)
);

module.exports = router;
