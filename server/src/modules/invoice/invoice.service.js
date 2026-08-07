/**
 * Invoice Service
 *
 * Core business logic for invoice management.
 * Handles draft creation, generation, cancellation, and lifecycle management.
 *
 * @module services/invoice
 */

import Invoice from '../../models/Invoice.js';
import InvoiceCounter from '../../models/InvoiceCounter.js';
import AuditLog from '../../models/AuditLog.js';
import { AppError } from '../../utils/AppError.js';
import logger from '../../logger/index.js';
import { GstCalculator } from '../../utils/GstCalculator.js';
import { calculateFinancialYear } from '../../utils/dateHelpers.js';

// ======================================================
// INVOICE LIST SERVICE
// ======================================================

/**
 * List invoices with advanced filtering and pagination
 * @param {Object} dealerId - Dealer ID for multi-tenancy
 * @param {Object} userId - User ID (for invoice_user role isolation)
 * @param {string} userRole - User role
 * @param {Object} filters - Advanced filters
 * @returns {Object} Paginated invoices and metadata
 */
export const listInvoices = async (dealerId, userId, userRole, filters) => {
  const {
    page = 1,
    limit = 20,
    search,
    status,
    paymentStatus,
    financialYear,
    fromDate,
    toDate,
    sortBy = 'createdAt',
    sortOrder = -1,
  } = filters;

  // Build filter
  const filter = {
    isDeleted: false,
    dealer: dealerId,
  };

  // Dealer isolation: invoice_user can only see their own invoices
  if (userRole === 'invoice_user') {
    filter.createdBy = userId;
  }

  // Search across multiple fields
  if (search && search.trim()) {
    filter.$or = [
      { invoiceNumber: { $regex: search.trim(), $options: 'i' } },
      { 'customer.fullName': { $regex: search.trim(), $options: 'i' } },
      { 'customer.mobile': { $regex: search.trim(), $options: 'i' } },
      { 'tractor.engineNumber': { $regex: search.trim(), $options: 'i' } },
      { 'tractor.chassisNumber': { $regex: search.trim(), $options: 'i' } },
      { 'tractor.productName': { $regex: search.trim(), $options: 'i' } },
    ];
  }

  // Status filter
  if (status && ['DRAFT', 'GENERATED', 'CANCELLED', 'VOID'].includes(status)) {
    filter.status = status;
  }

  // Payment status filter
  if (paymentStatus && ['UNPAID', 'PARTIAL', 'PAID'].includes(paymentStatus)) {
    filter.paymentStatus = paymentStatus;
  }

  // Financial year filter
  if (financialYear) {
    filter.financialYear = financialYear;
  }

  // Date range filter
  if (fromDate || toDate) {
    filter.invoiceDate = {};
    if (fromDate) filter.invoiceDate.$gte = new Date(fromDate);
    if (toDate) filter.invoiceDate.$lte = new Date(toDate);
  }

  // Validate sort parameters
  const validSortFields = [
    'createdAt',
    'invoiceDate',
    'invoiceNumber',
    'grandTotal',
    'paymentStatus',
  ];
  const finalSortBy = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
  const finalSortOrder = [-1, 1].includes(parseInt(sortOrder)) ? parseInt(sortOrder) : -1;

  // Execute query with pagination
  const skip = (page - 1) * limit;
  const [invoices, total] = await Promise.all([
    Invoice.find(filter)
      .select(
        'invoiceNumber invoiceDate customerName productName grandTotal status paymentStatus createdAt'
      )
      .sort({ [finalSortBy]: finalSortOrder })
      .skip(skip)
      .limit(parseInt(limit))
      .lean(),
    Invoice.countDocuments(filter),
  ]);

  return {
    data: invoices,
    meta: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      totalPages: Math.ceil(total / parseInt(limit)),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    },
  };
};

// ======================================================
// GET SINGLE INVOICE SERVICE
// ======================================================

/**
 * Retrieve complete invoice with all details
 * @param {string} invoiceId - Invoice ID
 * @param {string} dealerId - Dealer ID for multi-tenancy
 * @param {string} userId - User ID
 * @param {string} userRole - User role
 * @returns {Object} Complete invoice object
 */
export const getInvoiceById = async (invoiceId, dealerId, userId, userRole) => {
  // Build filter for multi-tenancy and role isolation
  const filter = {
    _id: invoiceId,
    isDeleted: false,
    dealer: dealerId,
  };

  if (userRole === 'invoice_user') {
    filter.createdBy = userId;
  }

  const invoice = await Invoice.findOne(filter)
    .populate('dealer', 'dealerName dealerCode')
    .populate('createdBy', 'firstName lastName email')
    .populate('tractor.productId')
    .populate('tractor.colorId');

  if (!invoice) {
    throw new AppError('Invoice not found', 404, 'INVOICE_NOT_FOUND');
  }

  return invoice;
};

// ======================================================
// CREATE DRAFT INVOICE SERVICE
// ======================================================

/**
 * Create a new draft invoice
 * @param {Object} invoiceData - Invoice data
 * @param {string} dealerId - Dealer ID
 * @param {string} userId - User ID
 * @returns {Object} Created draft invoice
 */
export const createDraftInvoice = async (invoiceData, dealerId, userId) => {
  try {
    // Set dealer and created by
    invoiceData.dealer = dealerId;
    invoiceData.createdBy = userId;

    // Calculate financial year if not provided
    if (!invoiceData.financialYear) {
      invoiceData.financialYear = calculateFinancialYear(new Date());
    }

    // Draft invoice should not have invoice number
    invoiceData.invoiceNumber = null;
    invoiceData.status = 'DRAFT';

    // Calculate totals
    if (invoiceData.products && Array.isArray(invoiceData.products)) {
      invoiceData.totals = calculateInvoiceTotals(invoiceData.products, invoiceData.finance);
    }

    // Create invoice
    const invoice = await Invoice.create(invoiceData);

    // Add audit log
    await createAuditLog(invoice._id, dealerId, userId, 'DRAFT_CREATED', {
      message: 'Draft invoice created',
      invoiceId: invoice._id,
    });

    logger.info('Draft invoice created', {
      invoiceId: invoice._id,
      dealerId,
      userId,
    });

    return invoice;
  } catch (error) {
    logger.error('Failed to create draft invoice', {
      error: error.message,
      dealerId,
      userId,
    });
    throw error;
  }
};

// ======================================================
// UPDATE DRAFT INVOICE SERVICE
// ======================================================

/**
 * Update a draft invoice
 * @param {string} invoiceId - Invoice ID
 * @param {Object} updateData - Data to update
 * @param {string} dealerId - Dealer ID
 * @param {string} userId - User ID
 * @param {string} userRole - User role
 * @returns {Object} Updated invoice
 */
export const updateDraftInvoice = async (invoiceId, updateData, dealerId, userId, userRole) => {
  // Get existing invoice
  const invoice = await getInvoiceById(invoiceId, dealerId, userId, userRole);

  // Can only update DRAFT invoices
  if (invoice.status !== 'DRAFT') {
    throw new AppError(
      'Cannot update generated or cancelled invoices',
      400,
      'INVOICE_NOT_DRAFT'
    );
  }

  // Prevent updating invoice number, status, or financial summary
  const restrictedFields = [
    'invoiceNumber',
    'status',
    'invoiceSequence',
    'financialYear',
    'grandTotal',
    'paymentStatus',
  ];
  restrictedFields.forEach((field) => {
    if (field in updateData) {
      delete updateData[field];
    }
  });

  // Recalculate totals if products changed
  if (updateData.products) {
    updateData.totals = calculateInvoiceTotals(updateData.products, updateData.finance || invoice.finance);
  }

  // Update invoice
  const updatedInvoice = await Invoice.findByIdAndUpdate(invoiceId, updateData, { new: true });

  // Add audit log
  await createAuditLog(invoiceId, dealerId, userId, 'DRAFT_UPDATED', {
    message: 'Draft invoice updated',
    changes: updateData,
  });

  logger.info('Draft invoice updated', {
    invoiceId,
    dealerId,
    userId,
  });

  return updatedInvoice;
};

// ======================================================
// DELETE DRAFT INVOICE SERVICE
// ======================================================

/**
 * Soft delete a draft invoice
 * @param {string} invoiceId - Invoice ID
 * @param {string} dealerId - Dealer ID
 * @param {string} userId - User ID
 * @param {string} userRole - User role
 * @returns {Object} Deleted invoice
 */
export const deleteDraftInvoice = async (invoiceId, dealerId, userId, userRole) => {
  // Get existing invoice
  const invoice = await getInvoiceById(invoiceId, dealerId, userId, userRole);

  // Can only delete DRAFT invoices
  if (invoice.status !== 'DRAFT') {
    throw new AppError('Cannot delete generated or cancelled invoices', 400, 'INVOICE_NOT_DRAFT');
  }

  // Soft delete
  const deletedInvoice = await Invoice.findByIdAndUpdate(
    invoiceId,
    {
      isDeleted: true,
      deletedAt: new Date(),
      deletedBy: userId,
    },
    { new: true }
  );

  // Add audit log
  await createAuditLog(invoiceId, dealerId, userId, 'DRAFT_DELETED', {
    message: 'Draft invoice deleted',
  });

  logger.info('Draft invoice deleted', {
    invoiceId,
    dealerId,
    userId,
  });

  return deletedInvoice;
};

// ======================================================
// DUPLICATE INVOICE SERVICE
// ======================================================

/**
 * Create a duplicate of an invoice as DRAFT
 * @param {string} invoiceId - Invoice ID to duplicate
 * @param {string} dealerId - Dealer ID
 * @param {string} userId - User ID
 * @param {string} userRole - User role
 * @returns {Object} New draft invoice
 */
export const duplicateInvoice = async (invoiceId, dealerId, userId, userRole) => {
  // Get existing invoice
  const sourceInvoice = await getInvoiceById(invoiceId, dealerId, userId, userRole);

  // Create new draft from source
  const duplicateData = {
    dealer: dealerId,
    createdBy: userId,
    financialYear: sourceInvoice.financialYear,
    status: 'DRAFT',
    invoiceNumber: null,
    customer: { ...sourceInvoice.customer },
    tractor: { ...sourceInvoice.tractor },
    products: sourceInvoice.products ? sourceInvoice.products.map((p) => ({ ...p })) : [],
    accessories: sourceInvoice.accessories ? sourceInvoice.accessories.map((a) => ({ ...a })) : [],
    finance: sourceInvoice.finance ? { ...sourceInvoice.finance } : {},
    payment: {
      paymentMode: 'CASH',
      paymentStatus: 'UNPAID',
      amount: 0,
    },
    remarks: `Duplicate of ${sourceInvoice.invoiceNumber || 'Draft'}`,
    // Do not copy audit history or payment history
  };

  // Create new invoice
  const duplicateInvoice = await Invoice.create(duplicateData);

  // Add audit log
  await createAuditLog(duplicateInvoice._id, dealerId, userId, 'INVOICE_DUPLICATED', {
    message: `Invoice duplicated from ${sourceInvoice.invoiceNumber || 'Draft'}`,
    sourceInvoiceId: sourceInvoice._id,
  });

  logger.info('Invoice duplicated', {
    sourceInvoiceId: invoiceId,
    duplicateInvoiceId: duplicateInvoice._id,
    dealerId,
    userId,
  });

  return duplicateInvoice;
};

// ======================================================
// GENERATE INVOICE SERVICE
// ======================================================

/**
 * Generate an invoice (convert from DRAFT to GENERATED)
 * Complete workflow: validate, get counter, generate number, create snapshots, calculate taxes, save
 * @param {string} invoiceId - Invoice ID
 * @param {string} dealerId - Dealer ID
 * @param {string} userId - User ID
 * @param {string} userRole - User role
 * @returns {Object} Generated invoice with invoice number
 */
export const generateInvoice = async (invoiceId, dealerId, userId, userRole) => {
  let invoice = await getInvoiceById(invoiceId, dealerId, userId, userRole);

  // Step 1: Validate invoice is in DRAFT status
  if (invoice.status !== 'DRAFT') {
    throw new AppError('Only draft invoices can be generated', 400, 'INVOICE_NOT_DRAFT');
  }

  // Step 2: Validate required fields
  if (!invoice.customer || !invoice.tractor || !invoice.products || invoice.products.length === 0) {
    throw new AppError(
      'Invoice must have customer, tractor, and at least one product',
      400,
      'INVOICE_INCOMPLETE'
    );
  }

  // Step 3: Get or create invoice counter
  const financialYear = invoice.financialYear || calculateFinancialYear(new Date());

  let counter = await InvoiceCounter.findOne({
    dealer: dealerId,
    financialYear,
  });

  if (!counter) {
    // Create counter if not exists
    counter = await InvoiceCounter.create({
      dealer: dealerId,
      financialYear,
      sequence: 0,
      prefix: 'INV',
    });
  }

  // Step 4: Generate invoice number and increment counter
  const invoiceSequence = await counter.incrementSequence();
  const invoiceNumber = `${counter.prefix}/${financialYear}/${String(invoiceSequence).padStart(5, '0')}`;

  // Step 5: Create dealer snapshot
  const dealerSnapshot = {
    dealerId: dealerId,
    // Dealer details would be populated from DealerSetting model
  };

  // Step 6: Calculate GST and totals
  const taxCalculation = GstCalculator.calculateTotals(
    invoice.products,
    invoice.finance || {}
  );

  // Step 7: Update invoice
  invoice.invoiceNumber = invoiceNumber;
  invoice.invoiceSequence = invoiceSequence;
  invoice.status = 'GENERATED';
  invoice.generatedAt = new Date();
  invoice.generatedBy = userId;
  invoice.dealerSnapshot = dealerSnapshot;
  invoice.totals = taxCalculation;
  invoice.paymentStatus = 'UNPAID';

  await invoice.save();

  // Step 8: Create audit log
  await createAuditLog(invoiceId, dealerId, userId, 'INVOICE_GENERATED', {
    message: 'Invoice generated successfully',
    invoiceNumber,
    grandTotal: invoice.totals.grandTotal,
  });

  logger.info('Invoice generated successfully', {
    invoiceId,
    invoiceNumber,
    dealerId,
    userId,
    grandTotal: invoice.totals.grandTotal,
  });

  return {
    id: invoice._id,
    invoiceNumber,
    grandTotal: invoice.totals.grandTotal,
    status: invoice.status,
    generatedAt: invoice.generatedAt,
  };
};

// ======================================================
// CANCEL INVOICE SERVICE
// ======================================================

/**
 * Cancel a generated invoice
 * @param {string} invoiceId - Invoice ID
 * @param {string} reason - Cancellation reason
 * @param {string} dealerId - Dealer ID
 * @param {string} userId - User ID
 * @returns {Object} Cancelled invoice
 */
export const cancelInvoice = async (invoiceId, reason, dealerId, userId) => {
  const invoice = await Invoice.findOne({
    _id: invoiceId,
    dealer: dealerId,
    isDeleted: false,
  });

  if (!invoice) {
    throw new AppError('Invoice not found', 404, 'INVOICE_NOT_FOUND');
  }

  // Can cancel GENERATED invoices only
  if (invoice.status === 'DRAFT') {
    throw new AppError(
      'Cannot cancel draft invoices. Use delete instead.',
      400,
      'INVOICE_IS_DRAFT'
    );
  }

  if (invoice.status === 'CANCELLED') {
    throw new AppError('Invoice is already cancelled', 400, 'INVOICE_ALREADY_CANCELLED');
  }

  // Update invoice
  invoice.status = 'CANCELLED';
  invoice.cancellationReason = reason;
  invoice.cancelledAt = new Date();
  invoice.cancelledBy = userId;
  invoice.paymentStatus = 'CANCELLED';

  await invoice.save();

  // Create audit log
  await createAuditLog(invoiceId, dealerId, userId, 'INVOICE_CANCELLED', {
    message: 'Invoice cancelled',
    reason,
    invoiceNumber: invoice.invoiceNumber,
  });

  logger.info('Invoice cancelled', {
    invoiceId,
    invoiceNumber: invoice.invoiceNumber,
    dealerId,
    userId,
    reason,
  });

  return invoice;
};

// ======================================================
// SEARCH INVOICES SERVICE
// ======================================================

/**
 * Advanced search invoices
 * @param {string} dealerId - Dealer ID
 * @param {string} query - Search query
 * @param {Object} filters - Additional filters
 * @returns {Array} Search results
 */
export const searchInvoices = async (dealerId, query, filters = {}) => {
  const searchFilter = {
    dealer: dealerId,
    isDeleted: false,
    $text: { $search: query },
  };

  if (filters.status) {
    searchFilter.status = filters.status;
  }

  const results = await Invoice.find(searchFilter)
    .select('invoiceNumber invoiceDate customer.fullName customer.mobile tractor.chassisNumber status')
    .limit(20)
    .lean();

  return results;
};

// ======================================================
// HELPER FUNCTIONS
// ======================================================

/**
 * Calculate invoice totals
 * @param {Array} products - Product line items
 * @param {Object} finance - Finance details
 * @returns {Object} Calculated totals
 */
const calculateInvoiceTotals = (products, finance = {}) => {
  let subtotal = 0;
  let totalDiscount = 0;
  let totalTaxableAmount = 0;
  let totalCGST = 0;
  let totalSGST = 0;
  let totalIGST = 0;
  let totalTax = 0;

  products.forEach((product) => {
    subtotal += product.basePrice * product.quantity;
    totalDiscount += product.discountAmount || 0;
    totalTaxableAmount += product.taxableAmount || 0;
    totalCGST += product.cgstAmount || 0;
    totalSGST += product.sgstAmount || 0;
    totalIGST += product.igstAmount || 0;
    totalTax += product.totalTax || 0;
  });

  const grandTotal = subtotal - totalDiscount + totalTax + (finance.financeCharges || 0);

  return {
    subtotal,
    totalDiscount,
    totalTaxableAmount,
    totalCGST,
    totalSGST,
    totalIGST,
    totalTax,
    financeCharges: finance.financeCharges || 0,
    roundOff: finance.roundOff || 0,
    grandTotal,
  };
};

/**
 * Create audit log entry
 * @param {string} invoiceId - Invoice ID
 * @param {string} dealerId - Dealer ID
 * @param {string} userId - User ID
 * @param {string} action - Action type
 * @param {Object} details - Action details
 */
const createAuditLog = async (invoiceId, dealerId, userId, action, details = {}) => {
  try {
    await AuditLog.create({
      entityType: 'INVOICE',
      entityId: invoiceId,
      dealer: dealerId,
      user: userId,
      action,
      details,
      timestamp: new Date(),
    });
  } catch (error) {
    logger.error('Failed to create audit log', {
      error: error.message,
      invoiceId,
      action,
    });
  }
};

export default {
  listInvoices,
  getInvoiceById,
  createDraftInvoice,
  updateDraftInvoice,
  deleteDraftInvoice,
  duplicateInvoice,
  generateInvoice,
  cancelInvoice,
  searchInvoices,
};
