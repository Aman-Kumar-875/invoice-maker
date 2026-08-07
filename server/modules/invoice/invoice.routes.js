import { Router } from 'express';
import * as invoiceController from './invoice.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { parsePagination as paginationMiddleware } from '../../middleware/pagination.js';
import { createInvoiceSchema, updateInvoiceSchema } from './invoice.validation.js';

const router = Router();

// All invoice routes require authentication
router.use(authenticate);

router.get('/', paginationMiddleware, invoiceController.list);
router.post('/', validate(createInvoiceSchema), invoiceController.create);
router.get('/number/:invoiceNumber', invoiceController.getByNumber);
router.get('/:id', invoiceController.get);
router.patch('/:id', validate(updateInvoiceSchema), invoiceController.update);

export default router;