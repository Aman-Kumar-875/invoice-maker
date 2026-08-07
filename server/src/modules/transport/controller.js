/**
 * Transport Controller
 *
 * Handles transport mode management operations.
 * Dealer Admin can manage transport modes within their dealer.
 * Invoice Users can view transport modes.
 */

import { MESSAGES, HTTP_STATUS, ERROR_CODES } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { AppError } from '../../utils/AppError.js';
import logger from '../../logger/index.js';
import TransportMode from '../../models/TransportMode.js';

// ======================================================
// LIST TRANSPORT MODES
// ======================================================

export const listTransport = asyncHandler(async (req, res, next) => {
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
      { modeCode: { $regex: search, $options: 'i' } },
    ];
  }

  if (status) filter.status = status;

  // Build sort
  const sort = { [sortBy]: sortOrder };

  // Execute query
  const [transportModes, total] = await Promise.all([
    TransportMode.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    TransportMode.countDocuments(filter),
  ]);

  return ResponseBuilder.paginated(
    res,
    transportModes,
    page,
    limit,
    total,
    'Transport modes retrieved successfully'
  );
});

// ======================================================
// CREATE TRANSPORT MODE
// ======================================================

export const createTransport = asyncHandler(async (req, res, next) => {
  const transportData = req.body;

  // Set dealer from authenticated user
  transportData.dealer = req.user.dealerId;

  // Check if mode code already exists
  if (transportData.modeCode) {
    const existingTransport = await TransportMode.findOne({
      modeCode: transportData.modeCode,
      isDeleted: false,
    });

    if (existingTransport) {
      throw new AppError('Transport mode code already exists', 409, 'RES_002');
    }
  }

  // Create transport mode
  const transport = await TransportMode.create(transportData);

  logger.info('Transport mode created successfully', {
    transportId: transport._id,
    name: transport.name,
    dealerId: transport.dealer,
    createdBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    transport,
    'Transport mode created successfully',
    HTTP_STATUS.CREATED
  );
});

// ======================================================
// GET TRANSPORT MODE
// ======================================================

export const getTransport = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const transport = await TransportMode.findOne({
    _id: id,
    dealer: req.user.dealerId,
    isDeleted: false,
  });

  if (!transport) {
    throw new AppError('Transport mode not found', 404, 'RES_001');
  }

  return ResponseBuilder.success(
    res,
    transport,
    'Transport mode retrieved successfully'
  );
});

// ======================================================
// UPDATE TRANSPORT MODE
// ======================================================

export const updateTransport = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const updateData = req.body;

  // Find transport mode
  const transport = await TransportMode.findOne({
    _id: id,
    dealer: req.user.dealerId,
    isDeleted: false,
  });

  if (!transport) {
    throw new AppError('Transport mode not found', 404, 'RES_001');
  }

  // Check if mode code is being changed
  if (updateData.modeCode && updateData.modeCode !== transport.modeCode) {
    const existingTransport = await TransportMode.findOne({
      modeCode: updateData.modeCode,
      isDeleted: false,
      _id: { $ne: id },
    });

    if (existingTransport) {
      throw new AppError('Transport mode code already exists', 409, 'RES_002');
    }
  }

  // Update transport mode
  Object.assign(transport, updateData);
  await transport.save();

  logger.info('Transport mode updated successfully', {
    transportId: transport._id,
    updatedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    transport,
    'Transport mode updated successfully'
  );
});

// ======================================================
// DELETE TRANSPORT MODE (Soft Delete)
// ======================================================

export const deleteTransport = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const transport = await TransportMode.findOne({
    _id: id,
    dealer: req.user.dealerId,
    isDeleted: false,
  });

  if (!transport) {
    throw new AppError('Transport mode not found', 404, 'RES_001');
  }

  // Soft delete
  transport.isDeleted = true;
  transport.deletedAt = new Date();
  transport.deletedBy = req.user.id;
  await transport.save();

  logger.info('Transport mode deleted successfully', {
    transportId: transport._id,
    deletedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    null,
    'Transport mode deleted successfully'
  );
});

// ======================================================
// ACTIVATE TRANSPORT MODE
// ======================================================

export const activateTransport = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const transport = await TransportMode.findOne({
    _id: id,
    dealer: req.user.dealerId,
    isDeleted: false,
  });

  if (!transport) {
    throw new AppError('Transport mode not found', 404, 'RES_001');
  }

  transport.status = 'ACTIVE';
  await transport.save();

  logger.info('Transport mode activated successfully', {
    transportId: transport._id,
    activatedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    transport,
    'Transport mode activated successfully'
  );
});

// ======================================================
// DEACTIVATE TRANSPORT MODE
// ======================================================

export const deactivateTransport = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const transport = await TransportMode.findOne({
    _id: id,
    dealer: req.user.dealerId,
    isDeleted: false,
  });

  if (!transport) {
    throw new AppError('Transport mode not found', 404, 'RES_001');
  }

  transport.status = 'INACTIVE';
  await transport.save();

  logger.info('Transport mode deactivated successfully', {
    transportId: transport._id,
    deactivatedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    transport,
    'Transport mode deactivated successfully'
  );
});

// ======================================================
// SEARCH TRANSPORT MODES
// ======================================================

export const searchTransport = asyncHandler(async (req, res, next) => {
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
    { modeCode: { $regex: q, $options: 'i' } },
  ];

  const transportModes = await TransportMode.find(filter)
    .limit(limit)
    .select('name modeCode')
    .lean();

  return ResponseBuilder.success(
    res,
    transportModes,
    'Transport modes retrieved successfully'
  );
});

// ======================================================
// EXPORT
// ======================================================

export default {
  listTransport,
  createTransport,
  getTransport,
  updateTransport,
  deleteTransport,
  activateTransport,
  deactivateTransport,
  searchTransport,
};