/**
 * Finance Controller
 *
 * Handles finance company management operations.
 * Dealer Admin can manage finance companies within their dealer.
 * Invoice Users can view finance companies.
 */

import { MESSAGES, HTTP_STATUS, ERROR_CODES } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { AppError } from '../../utils/AppError.js';
import logger from '../../logger/index.js';
import Finance from '../../models/Finance.js';

// ======================================================
// LIST FINANCE COMPANIES
// ======================================================

export const listFinance = asyncHandler(async (req, res, next) => {
  const { page, limit } = req.pagination;
  const { search, status } = req.filters;
  const { sortBy, sortOrder } = req.sort;

  // Build filter
  const filter = {
    isDeleted: false,
    dealer: req.user.dealerId,
  };

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { financeCode: { $regex: search, $options: 'i' } },
      { branch: { $regex: search, $options: 'i' } },
    ];
  }

  if (status) filter.status = status;

  // Build sort
  const sort = { [sortBy]: sortOrder };

  // Execute query
  const [financeCompanies, total] = await Promise.all([
    Finance.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Finance.countDocuments(filter),
  ]);

  return ResponseBuilder.paginated(
    res,
    financeCompanies,
    page,
    limit,
    total,
    'Finance companies retrieved successfully'
  );
});

// ======================================================
// CREATE FINANCE COMPANY
// ======================================================

export const createFinance = asyncHandler(async (req, res, next) => {
  const financeData = req.body;

  // Set dealer from authenticated user
  financeData.dealer = req.user.dealerId;

  // Check if finance code already exists
  if (financeData.financeCode) {
    const existingFinance = await Finance.findOne({
      financeCode: financeData.financeCode,
      isDeleted: false,
    });

    if (existingFinance) {
      throw new AppError('Finance code already exists', 409, 'RES_002');
    }
  }

  // Create finance company
  const finance = await Finance.create(financeData);

  logger.info('Finance company created successfully', {
    financeId: finance._id,
    name: finance.name,
    dealerId: finance.dealer,
    createdBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    finance,
    'Finance company created successfully',
    HTTP_STATUS.CREATED
  );
});

// ======================================================
// GET FINANCE COMPANY
// ======================================================

export const getFinance = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const finance = await Finance.findOne({
    _id: id,
    dealer: req.user.dealerId,
    isDeleted: false,
  });

  if (!finance) {
    throw new AppError('Finance company not found', 404, 'RES_001');
  }

  return ResponseBuilder.success(
    res,
    finance,
    'Finance company retrieved successfully'
  );
});

// ======================================================
// UPDATE FINANCE COMPANY
// ======================================================

export const updateFinance = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const updateData = req.body;

  // Find finance company
  const finance = await Finance.findOne({
    _id: id,
    dealer: req.user.dealerId,
    isDeleted: false,
  });

  if (!finance) {
    throw new AppError('Finance company not found', 404, 'RES_001');
  }

  // Check if finance code is being changed
  if (updateData.financeCode && updateData.financeCode !== finance.financeCode) {
    const existingFinance = await Finance.findOne({
      financeCode: updateData.financeCode,
      isDeleted: false,
      _id: { $ne: id },
    });

    if (existingFinance) {
      throw new AppError('Finance code already exists', 409, 'RES_002');
    }
  }

  // Update finance company
  Object.assign(finance, updateData);
  await finance.save();

  logger.info('Finance company updated successfully', {
    financeId: finance._id,
    updatedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    finance,
    'Finance company updated successfully'
  );
});

// ======================================================
// DELETE FINANCE COMPANY (Soft Delete)
// ======================================================

export const deleteFinance = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const finance = await Finance.findOne({
    _id: id,
    dealer: req.user.dealerId,
    isDeleted: false,
  });

  if (!finance) {
    throw new AppError('Finance company not found', 404, 'RES_001');
  }

  // Soft delete
  finance.isDeleted = true;
  finance.deletedAt = new Date();
  finance.deletedBy = req.user.id;
  await finance.save();

  logger.info('Finance company deleted successfully', {
    financeId: finance._id,
    deletedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    null,
    'Finance company deleted successfully'
  );
});

// ======================================================
// ACTIVATE FINANCE COMPANY
// ======================================================

export const activateFinance = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const finance = await Finance.findOne({
    _id: id,
    dealer: req.user.dealerId,
    isDeleted: false,
  });

  if (!finance) {
    throw new AppError('Finance company not found', 404, 'RES_001');
  }

  finance.status = 'ACTIVE';
  await finance.save();

  logger.info('Finance company activated successfully', {
    financeId: finance._id,
    activatedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    finance,
    'Finance company activated successfully'
  );
});

// ======================================================
// DEACTIVATE FINANCE COMPANY
// ======================================================

export const deactivateFinance = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const finance = await Finance.findOne({
    _id: id,
    dealer: req.user.dealerId,
    isDeleted: false,
  });

  if (!finance) {
    throw new AppError('Finance company not found', 404, 'RES_001');
  }

  finance.status = 'INACTIVE';
  await finance.save();

  logger.info('Finance company deactivated successfully', {
    financeId: finance._id,
    deactivatedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    finance,
    'Finance company deactivated successfully'
  );
});

// ======================================================
// SEARCH FINANCE COMPANIES
// ======================================================

export const searchFinance = asyncHandler(async (req, res, next) => {
  const { q } = req.query;
  const limit = parseInt(req.query.limit) || 20;

  if (!q || q.length < 2) {
    throw new AppError('Search term must be at least 2 characters', 400, 'VAL_001');
  }

  const filter = {
    dealer: req.user.dealerId,
    isDeleted: false,
    status: 'ACTIVE',
  };

  filter.$or = [
    { name: { $regex: q, $options: 'i' } },
    { financeCode: { $regex: q, $options: 'i' } },
  ];

  const financeCompanies = await Finance.find(filter)
    .limit(limit)
    .select('name financeCode branch')
    .lean();

  return ResponseBuilder.success(
    res,
    financeCompanies,
    'Finance companies retrieved successfully'
  );
});

// ======================================================
// EXPORT
// ======================================================

export default {
  listFinance,
  createFinance,
  getFinance,
  updateFinance,
  deleteFinance,
  activateFinance,
  deactivateFinance,
  searchFinance,
};