const express = require('express');
const rateLimit = require('express-rate-limit');
const authController = require('./auth.controller');
const { requireAuth } = require('../../middleware/authMiddleware');
const { validateBody } = require('../../middleware/validateMiddleware');
const { registerSchema, loginSchema } = require('./auth.validation');
const { env } = require('../../config/env');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.nodeEnv === 'test' ? 1000 : 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'TOO_MANY_REQUESTS',
      message: 'Too many authentication attempts. Please try again later.',
      details: [],
    },
  },
});

router.post('/register', authLimiter, validateBody(registerSchema), authController.register);
router.post('/login', authLimiter, validateBody(loginSchema), authController.login);
router.post('/logout', requireAuth, authController.logout);
router.get('/me', requireAuth, authController.getMe);

module.exports = router;
