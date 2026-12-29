const { Router } = require('express');
const { ExperienceController } = require('../controllers/experience.controller');
const { requireAuth } = require('../middlewares/auth.middleware');
const { verifyCsrf } = require('../middlewares/csrf.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { asyncHandler } = require('../utils/async-handler');
const { createExperienceSchema, updateExperienceSchema } = require('../validators/career.validator');
const { uuidParamSchema } = require('../validators/common.validator');

const router = Router();

router.get('/experiences', asyncHandler(ExperienceController.list));

router.post(
  '/admin/experiences',
  requireAuth,
  verifyCsrf,
  validate({ body: createExperienceSchema }),
  asyncHandler(ExperienceController.create)
);
router.put(
  '/admin/experiences/:id',
  requireAuth,
  verifyCsrf,
  validate({ params: uuidParamSchema, body: updateExperienceSchema }),
  asyncHandler(ExperienceController.update)
);
router.delete(
  '/admin/experiences/:id',
  requireAuth,
  verifyCsrf,
  validate({ params: uuidParamSchema }),
  asyncHandler(ExperienceController.remove)
);

module.exports = router;
