const { Router } = require('express');
const { TechnologyController } = require('../controllers/technology.controller');
const { requireAuth } = require('../middlewares/auth.middleware');
const { verifyCsrf } = require('../middlewares/csrf.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { asyncHandler } = require('../utils/async-handler');
const { uuidParamSchema } = require('../validators/common.validator');
const { createTechnologySchema, updateTechnologySchema } = require('../validators/taxonomy.validator');

const router = Router();

router.get('/technologies', asyncHandler(TechnologyController.list));

router.post(
  '/admin/technologies',
  requireAuth,
  verifyCsrf,
  validate({ body: createTechnologySchema }),
  asyncHandler(TechnologyController.create)
);
router.put(
  '/admin/technologies/:id',
  requireAuth,
  verifyCsrf,
  validate({ params: uuidParamSchema, body: updateTechnologySchema }),
  asyncHandler(TechnologyController.update)
);
router.delete(
  '/admin/technologies/:id',
  requireAuth,
  verifyCsrf,
  validate({ params: uuidParamSchema }),
  asyncHandler(TechnologyController.remove)
);

module.exports = router;
