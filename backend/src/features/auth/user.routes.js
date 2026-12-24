const express = require('express');
const authController = require('./auth.controller');
const { requireAuth, requireAdmin } = require('../../middleware/authMiddleware');
const {
  validateBody,
  validateQuery,
  validateObjectId,
} = require('../../middleware/validateMiddleware');
const {
  updateOwnProfileSchema,
  listUsersQuerySchema,
  adminUpdateUserSchema,
} = require('./auth.validation');

const router = express.Router();

// Signed-in customer self-service route
router.patch('/me', requireAuth, validateBody(updateOwnProfileSchema), authController.updateMe);

// Admin-only user management routes
router.get(
  '/',
  requireAuth,
  requireAdmin,
  validateQuery(listUsersQuerySchema),
  authController.listUsers
);
router.get('/:id', requireAuth, requireAdmin, validateObjectId('id'), authController.getUser);
router.patch(
  '/:id',
  requireAuth,
  requireAdmin,
  validateObjectId('id'),
  validateBody(adminUpdateUserSchema),
  authController.updateUser
);
router.delete(
  '/:id',
  requireAuth,
  requireAdmin,
  validateObjectId('id'),
  authController.deactivateUser
);

module.exports = router;
