const { Router } = require('express');
const { EducationController } = require('../controllers/education.controller');
const { requireAuth } = require('../middlewares/auth.middleware');
const { verifyCsrf } = require('../middlewares/csrf.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { asyncHandler } = require('../utils/async-handler');
const { createEducationSchema, updateEducationSchema } = require('../validators/career.validator');
const { uuidParamSchema } = require('../validators/common.validator');

const router = Router();

router.get('/educations', asyncHandler(EducationController.list));

router.post(
  '/admin/educations',
  requireAuth,
  verifyCsrf,
  validate({ body: createEducationSchema }),
  asyncHandler(EducationController.create)
);
router.put(
  '/admin/educations/:id',
  requireAuth,
  verifyCsrf,
  validate({ params: uuidParamSchema, body: updateEducationSchema }),
  asyncHandler(EducationController.update)
);
router.delete(
  '/admin/educations/:id',
  requireAuth,
  verifyCsrf,
  validate({ params: uuidParamSchema }),
  asyncHandler(EducationController.remove)
);

module.exports = router;
