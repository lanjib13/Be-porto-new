const { Router } = require('express');
const { ProjectController } = require('../controllers/project.controller');
const { requireAuth } = require('../middlewares/auth.middleware');
const { verifyCsrf } = require('../middlewares/csrf.middleware');
const { uploadMultipleImages, uploadSingleImage } = require('../middlewares/upload.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { asyncHandler } = require('../utils/async-handler');
const {
  reorderItemsSchema,
  slugParamSchema,
  uuidParamSchema,
} = require('../validators/common.validator');
const {
  adminProjectsQuerySchema,
  createProjectSchema,
  projectImageParamSchema,
  publicProjectsQuerySchema,
  updateProjectSchema,
  updateProjectStatusSchema,
  updateProjectTechnologiesSchema,
} = require('../validators/project.validator');

const router = Router();

router.get(
  '/projects',
  validate({ query: publicProjectsQuerySchema }),
  asyncHandler(ProjectController.listPublic)
);
router.get('/projects/featured', asyncHandler(ProjectController.listFeaturedPublic));
router.get(
  '/projects/:slug',
  validate({ params: slugParamSchema }),
  asyncHandler(ProjectController.getPublicBySlug)
);

router.get(
  '/admin/projects',
  requireAuth,
  validate({ query: adminProjectsQuerySchema }),
  asyncHandler(ProjectController.listAdmin)
);
router.get(
  '/admin/projects/:id',
  requireAuth,
  validate({ params: uuidParamSchema }),
  asyncHandler(ProjectController.getAdminById)
);
router.post(
  '/admin/projects',
  requireAuth,
  verifyCsrf,
  validate({ body: createProjectSchema }),
  asyncHandler(ProjectController.create)
);
router.put(
  '/admin/projects/:id',
  requireAuth,
  verifyCsrf,
  validate({ params: uuidParamSchema, body: updateProjectSchema }),
  asyncHandler(ProjectController.update)
);
router.delete(
  '/admin/projects/:id',
  requireAuth,
  verifyCsrf,
  validate({ params: uuidParamSchema }),
  asyncHandler(ProjectController.remove)
);
router.post(
  '/admin/projects/:id/thumbnail',
  requireAuth,
  verifyCsrf,
  validate({ params: uuidParamSchema }),
  uploadSingleImage,
  asyncHandler(ProjectController.uploadThumbnail)
);
router.post(
  '/admin/projects/:id/images',
  requireAuth,
  verifyCsrf,
  validate({ params: uuidParamSchema }),
  uploadMultipleImages,
  asyncHandler(ProjectController.uploadImages)
);
router.patch(
  '/admin/projects/:id/images/reorder',
  requireAuth,
  verifyCsrf,
  validate({ params: uuidParamSchema, body: reorderItemsSchema }),
  asyncHandler(ProjectController.reorderImages)
);
router.delete(
  '/admin/projects/:id/images/:imageId',
  requireAuth,
  verifyCsrf,
  validate({ params: projectImageParamSchema }),
  asyncHandler(ProjectController.deleteImage)
);
router.put(
  '/admin/projects/:id/technologies',
  requireAuth,
  verifyCsrf,
  validate({ params: uuidParamSchema, body: updateProjectTechnologiesSchema }),
  asyncHandler(ProjectController.replaceTechnologies)
);
router.patch(
  '/admin/projects/:id/status',
  requireAuth,
  verifyCsrf,
  validate({ params: uuidParamSchema, body: updateProjectStatusSchema }),
  asyncHandler(ProjectController.updateStatus)
);

module.exports = router;
