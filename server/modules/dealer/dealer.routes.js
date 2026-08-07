import { Router } from 'express';
import * as dealerController from './dealer.controller.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { parsePagination as paginationMiddleware } from '../../middleware/pagination.js';
import { createDealerSchema, updateDealerSchema } from './dealer.validation.js';

const router = Router();

// Super admin only - manage all dealers
router.get(
  '/',
  authenticate,
  authorize('super_admin'),
  paginationMiddleware,
  dealerController.list
);

router.post(
  '/',
  authenticate,
  authorize('super_admin'),
  validate(createDealerSchema),
  dealerController.create
);

router.get('/:id', authenticate, authorize('super_admin'), dealerController.get);
router.patch('/:id', authenticate, authorize('super_admin'), validate(updateDealerSchema), dealerController.update);

// Dealer admin routes (self-service)
router.get('/me/info', authenticate, dealerController.getMyDealer);
router.patch('/me/settings', authenticate, authorize('dealer_admin', 'super_admin'), validate(updateDealerSchema), dealerController.updateMyDealer);
router.get('/me/next-invoice-number', authenticate, dealerController.nextInvoiceNumber);

export default router;