const { Router } = require('express');
const { AuthController } = require('../controllers/auth.controller');
const { requireAuth } = require('../middlewares/auth.middleware');
const { verifyCsrf } = require('../middlewares/csrf.middleware');
const { loginRateLimiter } = require('../middlewares/rate-limit.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { asyncHandler } = require('../utils/async-handler');
const { loginSchema } = require('../validators/auth.validator');

const router = Router();

router.get('/csrf-token', asyncHandler(AuthController.csrfToken));
router.post('/login', loginRateLimiter, validate({ body: loginSchema }), asyncHandler(AuthController.login));
router.post('/refresh', asyncHandler(AuthController.refresh));
router.post('/logout', requireAuth, verifyCsrf, asyncHandler(AuthController.logout));
router.get('/me', requireAuth, asyncHandler(AuthController.me));

module.exports = router;
