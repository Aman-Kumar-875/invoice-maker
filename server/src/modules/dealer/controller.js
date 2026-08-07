/**
 * Dealer Controller
 *
 * Handles dealer management operations.
 * Super Admin only for most operations.
 */

import { MESSAGES, HTTP_STATUS, ERROR_CODES } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import AppError from '../../utils/AppError.js';
import logger from '../../logger/index.js';
import Dealer from '../../models/Dealer.js';
import User from '../../models/User.js';
import DealerSetting from '../../models/DealerSetting.js';

// ======================================================
// LIST DEALERS
// ======================================================

export const listDealers = asyncHandler(async (req, res, next) => {
  const { page, limit } = req.pagination;
  const { search, status, subscriptionStatus } = req.filters;
  const { sortBy, sortOrder } = req.sort;

  // Build filter
  const filter = { isDeleted: false };

  if (search) {
    filter.$or = [
      { businessName: { $regex: search, $options: 'i' } },
      { legalBusinessName: { $regex: search, $options: 'i' } },
      { dealerCode: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { mobile: { $regex: search, $options: 'i' } },
      { gstNumber: { $regex: search, $options: 'i' } },
    ];
  }

  if (status) filter.status = status;
  if (subscriptionStatus) filter.subscriptionStatus = subscriptionStatus;

  // Build sort
  const sort = { [sortBy]: sortOrder };

  // Execute query
  const [dealers, total] = await Promise.all([
    Dealer.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Dealer.countDocuments(filter),
  ]);

  return ResponseBuilder.paginated(
    res,
    dealers,
    page,
    limit,
    total,
    'Dealers retrieved successfully'
  );
});

// ======================================================
// CREATE DEALER
// ======================================================

export const createDealer = asyncHandler(async (req, res, next) => {
  const dealerData = req.body;

  // Check if dealer code already exists
  const existingDealer = await Dealer.findOne({
    dealerCode: dealerData.dealerCode,
    isDeleted: false,
  });

  if (existingDealer) {
    throw new AppError('Dealer code already exists', 409, 'RES_002');
  }

  // Check if GST number already exists
  if (dealerData.gstNumber) {
    const existingGst = await Dealer.findOne({
      gstNumber: dealerData.gstNumber,
      isDeleted: false,
    });

    if (existingGst) {
      throw new AppError('GST number already exists', 409, 'RES_002');
    }
  }

  // Create dealer
  const dealer = await Dealer.create(dealerData);

  // Create default dealer settings
  await DealerSetting.create({
    dealer: dealer._id,
  });

  // Create invoice counter
  const InvoiceCounter = (await import('../../models/InvoiceCounter.js')).default;
  await InvoiceCounter.create({
    dealer: dealer._id,
    financialYear: getCurrentFinancialYear(),
    currentSequence: 0,
  });

  logger.info('Dealer created successfully', {
    dealerId: dealer._id,
    dealerCode: dealer.dealerCode,
    createdBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    dealer,
    'Dealer created successfully',
    HTTP_STATUS.CREATED
  );
});

// ======================================================
// GET DEALER
// ======================================================

export const getDealer = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const dealer = await Dealer.findOne({
    _id: id,
    isDeleted: false,
  });

  if (!dealer) {
    throw new AppError('Dealer not found', 404, 'RES_001');
  }

  return ResponseBuilder.success(
    res,
    dealer,
    'Dealer retrieved successfully'
  );
});

// ======================================================
// UPDATE DEALER
// ======================================================

export const updateDealer = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const updateData = req.body;

  // Find dealer
  const dealer = await Dealer.findOne({
    _id: id,
    isDeleted: false,
  });

  if (!dealer) {
    throw new AppError('Dealer not found', 404, 'RES_001');
  }

  // Check if dealer code is being changed
  if (updateData.dealerCode && updateData.dealerCode !== dealer.dealerCode) {
    const existingDealer = await Dealer.findOne({
      dealerCode: updateData.dealerCode,
      isDeleted: false,
      _id: { $ne: id },
    });

    if (existingDealer) {
      throw new AppError('Dealer code already exists', 409, 'RES_002');
    }
  }

  // Check if GST number is being changed
  if (updateData.gstNumber && updateData.gstNumber !== dealer.gstNumber) {
    const existingGst = await Dealer.findOne({
      gstNumber: updateData.gstNumber,
      isDeleted: false,
      _id: { $ne: id },
    });

    if (existingGst) {
      throw new AppError('GST number already exists', 409, 'RES_002');
    }
  }

  // Update dealer
  Object.assign(dealer, updateData);
  await dealer.save();

  logger.info('Dealer updated successfully', {
    dealerId: dealer._id,
    updatedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    dealer,
    'Dealer updated successfully'
  );
});

// ======================================================
// DELETE DEALER (Soft Delete)
// ======================================================

export const deleteDealer = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const dealer = await Dealer.findOne({
    _id: id,
    isDeleted: false,
  });

  if (!dealer) {
    throw new AppError('Dealer not found', 404, 'RES_001');
  }

  // Soft delete
  dealer.isDeleted = true;
  dealer.deletedAt = new Date();
  dealer.deletedBy = req.user.id;
  await dealer.save();

  logger.info('Dealer deleted successfully', {
    dealerId: dealer._id,
    deletedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    null,
    'Dealer deleted successfully'
  );
});

// ======================================================
// SUSPEND DEALER
// ======================================================

export const suspendDealer = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { reason } = req.body;

  const dealer = await Dealer.findOne({
    _id: id,
    isDeleted: false,
  });

  if (!dealer) {
    throw new AppError('Dealer not found', 404, 'RES_001');
  }

  dealer.status = 'SUSPENDED';
  dealer.suspensionReason = reason || null;
  dealer.suspendedAt = new Date();
  dealer.suspendedBy = req.user.id;
  await dealer.save();

  // Revoke all active sessions for this dealer's users
  const users = await User.find({
    dealer: id,
    isDeleted: false,
    status: 'ACTIVE',
  });

  const Session = (await import('../../models/Session.js')).default;
  for (const user of users) {
    await Session.revokeAllByUser(user._id, 'Dealer suspended');
  }

  logger.info('Dealer suspended successfully', {
    dealerId: dealer._id,
    reason,
    suspendedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    dealer,
    'Dealer suspended successfully'
  );
});

// ======================================================
// ACTIVATE DEALER
// ======================================================

export const activateDealer = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const dealer = await Dealer.findOne({
    _id: id,
    isDeleted: false,
  });

  if (!dealer) {
    throw new AppError('Dealer not found', 404, 'RES_001');
  }

  dealer.status = 'ACTIVE';
  dealer.suspensionReason = null;
  dealer.suspendedAt = null;
  dealer.suspendedBy = null;
  await dealer.save();

  logger.info('Dealer activated successfully', {
    dealerId: dealer._id,
    activatedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    dealer,
    'Dealer activated successfully'
  );
});

// ======================================================
// GET DEALER STATS
// ======================================================

export const getDealerStats = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const dealer = await Dealer.findOne({
    _id: id,
    isDeleted: false,
  });

  if (!dealer) {
    throw new AppError('Dealer not found', 404, 'RES_001');
  }

  // Get stats
  const [userCount, invoiceCount, productCount] = await Promise.all([
    User.countDocuments({ dealer: id, isDeleted: false }),
    Invoice.countDocuments({ dealer: id, isDeleted: false }),
    Product.countDocuments({ dealer: id, isDeleted: false }),
  ]);

  const stats = {
    userCount,
    invoiceCount,
    productCount,
  };

  return ResponseBuilder.success(
    res,
    stats,
    'Dealer stats retrieved successfully'
  );
});


// ======================================================
// GET NEXT INVOICE NUMBER
// ======================================================

export const getNextInvoiceNumber = asyncHandler(async (req, res, next) => {
  const InvoiceCounter = (await import('../../models/InvoiceCounter.js')).default;

  const financialYear = InvoiceCounter.getCurrentFinancialYear();
  const counter = await InvoiceCounter.findByDealerAndYear(req.user.dealerId, financialYear);

  if (!counter) {
    return ResponseBuilder.success(
      res,
      { invoiceNumber: `INV/${financialYear}/00001` },
      'Next invoice number retrieved successfully'
    );
  }

  const { invoiceNumber } = counter.generateInvoiceNumber(counter.invoicePrefix || 'INV', 5);

  return ResponseBuilder.success(
    res,
    { invoiceNumber },
    'Next invoice number retrieved successfully'
  );
});

// ======================================================
// HELPER FUNCTIONS
// ======================================================

/**
 * Get current financial year (Indian)
 */
const getCurrentFinancialYear = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  // Financial year starts in April
  if (month >= 3) {
    return `${year}-${(year + 1).toString().slice(-2)}`;
  } else {
    return `${year - 1}-${year.toString().slice(-2)}`;
  }
};

// ======================================================
// EXPORT
// ======================================================

export default {
  listDealers,
  createDealer,
  getDealer,
  updateDealer,
  deleteDealer,
  suspendDealer,
  activateDealer,
  getDealerStats,
  getNextInvoiceNumber,
};