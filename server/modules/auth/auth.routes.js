import { Router } from 'express';
import * as authController from './auth.controller.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { parsePagination as paginationMiddleware } from '../../middleware/pagination.js';
import {
  loginSchema,
  createUserSchema,
  updateUserSchema,
  changePasswordSchema,
} from './auth.validation.js';

const router = Router();

// Public routes
router.post('/login', validate(loginSchema), authController.login);

// Protected routes
router.get('/me', authenticate, authController.getMe);
router.post('/change-password', authenticate, validate(changePasswordSchema), authController.changePassword);

// Dealer admin / Super admin routes
router.get(
  '/users',
  authenticate,
  authorize('super_admin', 'dealer_admin'),
  paginationMiddleware,
  authController.listUsers
);

router.post(
  '/users',
  authenticate,
  authorize('super_admin', 'dealer_admin'),
  validate(createUserSchema),
  authController.createUser
);

router.patch(
  '/users/:id',
  authenticate,
  authorize('super_admin', 'dealer_admin'),
  validate(updateUserSchema),
  authController.updateUser
);

export default router;