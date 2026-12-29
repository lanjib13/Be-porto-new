const { Router } = require('express');
const { SkillController } = require('../controllers/skill.controller');
const { requireAuth } = require('../middlewares/auth.middleware');
const { verifyCsrf } = require('../middlewares/csrf.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { asyncHandler } = require('../utils/async-handler');
const { reorderItemsSchema, uuidParamSchema } = require('../validators/common.validator');
const { createSkillSchema, updateSkillSchema } = require('../validators/taxonomy.validator');

const router = Router();

router.get('/skills', asyncHandler(SkillController.list));

router.post(
  '/admin/skills',
  requireAuth,
  verifyCsrf,
  validate({ body: createSkillSchema }),
  asyncHandler(SkillController.create)
);
router.patch(
  '/admin/skills/reorder',
  requireAuth,
  verifyCsrf,
  validate({ body: reorderItemsSchema }),
  asyncHandler(SkillController.reorder)
);
router.put(
  '/admin/skills/:id',
  requireAuth,
  verifyCsrf,
  validate({ params: uuidParamSchema, body: updateSkillSchema }),
  asyncHandler(SkillController.update)
);
router.delete(
  '/admin/skills/:id',
  requireAuth,
  verifyCsrf,
  validate({ params: uuidParamSchema }),
  asyncHandler(SkillController.remove)
);

module.exports = router;
