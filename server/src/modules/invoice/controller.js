/**
 * Invoice Controller
 *
 * Handles invoice management operations.
 * Dealer Admin and Invoice Users can manage invoices within their dealer.
 */

import { MESSAGES, HTTP_STATUS, ERROR_CODES } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { AppError } from '../../utils/AppError.js';
import logger from '../../logger/index.js';
import Invoice from '../../models/Invoice.js';
import InvoiceCounter from '../../models/InvoiceCounter.js';
import { ROLE_PERMISSIONS } from '../../constants/permissions.js';

// ======================================================
// LIST INVOICES
// ======================================================

export const listInvoices = asyncHandler(async (req, res, next) => {
  const { page, limit } = req.pagination;
  const { search, status, paymentStatus, financialYear } = req.filters;
  const { sortBy, sortOrder } = req.sort;

  // Build filter
  const filter = {
    isDeleted: false,
    dealer: req.user.dealerId,
  };

  // Invoice User can only see their own invoices
  if (req.user.role === 'invoice_user') {
    filter.createdBy = req.user.id;
  }

  if (search) {
    filter.$or = [
      { invoiceNumber: { $regex: search, $options: 'i' } },
      { 'customer.fullName': { $regex: search, $options: 'i' } },
      { 'customer.mobile': { $regex: search, $options: 'i' } },
      { 'tractor.chassisNumber': { $regex: search, $options: 'i' } },
      { 'tractor.engineNumber': { $regex: search, $options: 'i' } },
    ];
  }

  if (status) filter.status = status;
  if (paymentStatus) filter['payment.paymentStatus'] = paymentStatus;
  if (financialYear) filter.financialYear = financialYear;

  // Build sort
  const sort = { [sortBy]: sortOrder };

  // Execute query
  const [invoices, total] = await Promise.all([
    Invoice.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Invoice.countDocuments(filter),
  ]);

  return ResponseBuilder.paginated(
    res,
    invoices,
    page,
    limit,
    total,
    'Invoices retrieved successfully'
  );
});

// ======================================================
// CREATE INVOICE
// ======================================================

export const createInvoice = asyncHandler(async (req, res, next) => {
  const invoiceData = req.body;

  // Set dealer and created by
  invoiceData.dealer = req.user.dealerId;
  invoiceData.createdBy = req.user.id;

  // Get invoice counter
  const counter = await InvoiceCounter.findOne({
    dealer: req.user.dealerId,
    financialYear: invoiceData.financialYear,
  });

  if (!counter) {
    throw new AppError('Invoice counter not found', 400, 'BIZ_001');
  }

  // Generate invoice number using the counter's method
  const { invoiceNumber, sequence: invoiceSequence } = counter.generateInvoiceNumber(
    invoiceData.invoicePrefix || 'INV',
    5
  );

  invoiceData.invoiceNumber = invoiceNumber;
  invoiceData.invoiceSequence = invoiceSequence;

  // Increment the counter
  await counter.increment(invoiceNumber);

  // Create invoice
  const invoice = await Invoice.create(invoiceData);

  // Add audit log
  await invoice.addAuditLog('Created', req.user.id, req.ip, req.deviceType, 'Invoice created');

  logger.info('Invoice created successfully', {
    invoiceId: invoice._id,
    invoiceNumber: invoice.invoiceNumber,
    dealerId: invoice.dealer,
    createdBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    invoice,
    'Invoice created successfully',
    HTTP_STATUS.CREATED
  );
});

// ======================================================
// GET INVOICE
// ======================================================

export const getInvoice = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  // Build filter
  const filter = {
    _id: id,
    isDeleted: false,
    dealer: req.user.dealerId,
  };

  // Invoice User can only view their own invoices
  if (req.user.role === 'invoice_user') {
    filter.createdBy = req.user.id;
  }

  const invoice = await Invoice.findOne(filter);

  if (!invoice) {
    throw new AppError('Invoice not found', 404, 'RES_001');
  }

  return ResponseBuilder.success(
    res,
    invoice,
    'Invoice retrieved successfully'
  );
});

// ======================================================
// UPDATE INVOICE
// ======================================================

export const updateInvoice = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const updateData = req.body;

  // Build filter
  const filter = {
    _id: id,
    isDeleted: false,
    dealer: req.user.dealerId,
  };

  // Invoice User can only update their own draft invoices
  if (req.user.role === 'invoice_user') {
    filter.createdBy = req.user.id;
    filter.status = 'DRAFT';
  }

  // Find invoice
  const invoice = await Invoice.findOne(filter);
  if (!invoice) {
    throw new AppError('Invoice not found', 404, 'RES_001');
  }

  // Check if invoice is already generated
  if (invoice.status === 'GENERATED' && !ROLE_PERMISSIONS[req.user.role]?.includes('invoice:update')) {
    throw new AppError('Cannot update generated invoice', 400, 'BIZ_003');
  }

  // Increment version
  invoice.version += 1;

  // Update invoice
  Object.assign(invoice, updateData);
  invoice.updatedBy = req.user.id;
  await invoice.save();

  // Add audit log
  await invoice.addAuditLog('Updated', req.user.id, req.ip, req.deviceType, 'Invoice updated');

  logger.info('Invoice updated successfully', {
    invoiceId: invoice._id,
    invoiceNumber: invoice.invoiceNumber,
    updatedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    invoice,
    'Invoice updated successfully'
  );
});

// ======================================================
// GENERATE INVOICE
// ======================================================

export const generateInvoice = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  // Build filter
  const filter = {
    _id: id,
    isDeleted: false,
    dealer: req.user.dealerId,
    status: 'DRAFT',
  };

  // Invoice User can only generate their own invoices
  if (req.user.role === 'invoice_user') {
    filter.createdBy = req.user.id;
  }

  // Find invoice
  const invoice = await Invoice.findOne(filter);
  if (!invoice) {
    throw new AppError('Invoice not found or already generated', 404, 'RES_001');
  }

  // Update status
  invoice.status = 'GENERATED';
  invoice.updatedBy = req.user.id;
  await invoice.save();

  // Add audit log
  await invoice.addAuditLog('PDF Generated', req.user.id, req.ip, req.deviceType, 'Invoice generated');

  logger.info('Invoice generated successfully', {
    invoiceId: invoice._id,
    invoiceNumber: invoice.invoiceNumber,
    generatedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    invoice,
    'Invoice generated successfully'
  );
});

// ======================================================
// CANCEL INVOICE
// ======================================================

export const cancelInvoice = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { reason } = req.body;

  // Build filter
  const filter = {
    _id: id,
    isDeleted: false,
    dealer: req.user.dealerId,
  };

  // Invoice User cannot cancel invoices
  if (req.user.role === 'invoice_user') {
    throw new AppError('Insufficient permissions', 403, 'AUTH_006');
  }

  // Find invoice
  const invoice = await Invoice.findOne(filter);
  if (!invoice) {
    throw new AppError('Invoice not found', 404, 'RES_001');
  }

  // Check if invoice can be cancelled
  if (invoice.paymentStatus === 'Paid') {
    throw new AppError('Cannot cancel paid invoice', 400, 'BIZ_004');
  }

  // Cancel invoice
  await invoice.cancel(req.user.id, reason, req.ip, req.deviceType);

  logger.info('Invoice cancelled successfully', {
    invoiceId: invoice._id,
    invoiceNumber: invoice.invoiceNumber,
    cancelledBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    invoice,
    'Invoice cancelled successfully'
  );
});

// ======================================================
// VOID INVOICE
// ======================================================

export const voidInvoice = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { reason } = req.body;

  // Build filter
  const filter = {
    _id: id,
    isDeleted: false,
    dealer: req.user.dealerId,
  };

  // Invoice User cannot void invoices
  if (req.user.role === 'invoice_user') {
    throw new AppError('Insufficient permissions', 403, 'AUTH_006');
  }

  // Find invoice
  const invoice = await Invoice.findOne(filter);
  if (!invoice) {
    throw new AppError('Invoice not found', 404, 'RES_001');
  }

  // Void invoice
  await invoice.void(req.user.id, reason, req.ip, req.deviceType);

  logger.info('Invoice voided successfully', {
    invoiceId: invoice._id,
    invoiceNumber: invoice.invoiceNumber,
    voidedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    invoice,
    'Invoice voided successfully'
  );
});

// ======================================================
// SEARCH INVOICES
// ======================================================

export const searchInvoices = asyncHandler(async (req, res, next) => {
  const { q } = req.query;
  const limit = parseInt(req.query.limit) || 20;

  if (!q || q.length < 2) {
    throw new AppError('Search term must be at least 2 characters', 400, 'VAL_001');
  }

  const filter = {
    dealer: req.user.dealerId,
    isDeleted: false,
  };

  // Invoice User can only search their own invoices
  if (req.user.role === 'invoice_user') {
    filter.createdBy = req.user.id;
  }

  filter.$or = [
    { invoiceNumber: { $regex: q, $options: 'i' } },
    { 'customer.fullName': { $regex: q, $options: 'i' } },
    { 'customer.mobile': { $regex: q, $options: 'i' } },
    { 'tractor.chassisNumber': { $regex: q, $options: 'i' } },
    { 'tractor.engineNumber': { $regex: q, $options: 'i' } },
  ];

  const invoices = await Invoice.find(filter)
    .limit(limit)
    .select('invoiceNumber customer.fullName tractor.chassisNumber grandTotal status invoiceDate')
    .lean();

  return ResponseBuilder.success(
    res,
    invoices,
    'Invoices retrieved successfully'
  );
});

// ======================================================
// EXPORT
// ======================================================

export default {
  listInvoices,
  createInvoice,
  getInvoice,
  updateInvoice,
  generateInvoice,
  cancelInvoice,
  voidInvoice,
  searchInvoices,
};