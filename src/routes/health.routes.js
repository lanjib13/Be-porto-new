const { Router } = require('express');
const { sendSuccess } = require('../utils/api-response');

const router = Router();

router.get('/health', (_req, res) => {
  return sendSuccess(res, {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

module.exports = router;
