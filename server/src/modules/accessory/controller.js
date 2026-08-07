/**
 * Accessory Controller
 *
 * Handles accessory management operations.
 * Dealer Admin can manage accessories within their dealer.
 * Invoice Users can view accessories.
 */

import { MESSAGES, HTTP_STATUS, ERROR_CODES } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { AppError } from '../../utils/AppError.js';
import logger from '../../logger/index.js';
import Accessory from '../../models/Accessory.js';

// ======================================================
// LIST ACCESSORIES
// ======================================================

export const listAccessories = asyncHandler(async (req, res, next) => {
  const { page, limit } = req.pagination;
  const { search, status, category } = req.filters;
  const { sortBy, sortOrder } = req.sort;

  // Build filter
  const filter = {
    isDeleted: false,
    dealer: req.user.dealerId,
  };

  if (search) {
    filter.$or = [
      { accessoryName: { $regex: search, $options: 'i' } },
      { accessoryCode: { $regex: search, $options: 'i' } },
      { hsn: { $regex: search, $options: 'i' } },
    ];
  }

  if (status) filter.status = status;
  if (category) filter.category = category;

  // Build sort
  const sort = { [sortBy]: sortOrder };

  // Execute query
  const [accessories, total] = await Promise.all([
    Accessory.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Accessory.countDocuments(filter),
  ]);

  return ResponseBuilder.paginated(
    res,
    accessories,
    page,
    limit,
    total,
    'Accessories retrieved successfully'
  );
});

// ======================================================
// CREATE ACCESSORY
// ======================================================

export const createAccessory = asyncHandler(async (req, res, next) => {
  const accessoryData = req.body;

  // Set dealer from authenticated user
  accessoryData.dealer = req.user.dealerId;

  // Check if accessory code already exists
  if (accessoryData.accessoryCode) {
    const existingAccessory = await Accessory.findOne({
      accessoryCode: accessoryData.accessoryCode,
      isDeleted: false,
    });

    if (existingAccessory) {
      throw new AppError('Accessory code already exists', 409, 'RES_002');
    }
  }

  // Create accessory
  const accessory = await Accessory.create(accessoryData);

  logger.info('Accessory created successfully', {
    accessoryId: accessory._id,
    accessoryName: accessory.accessoryName,
    dealerId: accessory.dealer,
    createdBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    accessory,
    'Accessory created successfully',
    HTTP_STATUS.CREATED
  );
});

// ======================================================
// GET ACCESSORY
// ======================================================

export const getAccessory = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const accessory = await Accessory.findOne({
    _id: id,
    dealer: req.user.dealerId,
    isDeleted: false,
  });

  if (!accessory) {
    throw new AppError('Accessory not found', 404, 'RES_001');
  }

  return ResponseBuilder.success(
    res,
    accessory,
    'Accessory retrieved successfully'
  );
});

// ======================================================
// UPDATE ACCESSORY
// ======================================================

export const updateAccessory = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const updateData = req.body;

  // Find accessory
  const accessory = await Accessory.findOne({
    _id: id,
    dealer: req.user.dealerId,
    isDeleted: false,
  });

  if (!accessory) {
    throw new AppError('Accessory not found', 404, 'RES_001');
  }

  // Check if accessory code is being changed
  if (updateData.accessoryCode && updateData.accessoryCode !== accessory.accessoryCode) {
    const existingAccessory = await Accessory.findOne({
      accessoryCode: updateData.accessoryCode,
      isDeleted: false,
      _id: { $ne: id },
    });

    if (existingAccessory) {
      throw new AppError('Accessory code already exists', 409, 'RES_002');
    }
  }

  // Update accessory
  Object.assign(accessory, updateData);
  await accessory.save();

  logger.info('Accessory updated successfully', {
    accessoryId: accessory._id,
    updatedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    accessory,
    'Accessory updated successfully'
  );
});

// ======================================================
// DELETE ACCESSORY (Soft Delete)
// ======================================================

export const deleteAccessory = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const accessory = await Accessory.findOne({
    _id: id,
    dealer: req.user.dealerId,
    isDeleted: false,
  });

  if (!accessory) {
    throw new AppError('Accessory not found', 404, 'RES_001');
  }

  // Soft delete
  accessory.isDeleted = true;
  accessory.deletedAt = new Date();
  accessory.deletedBy = req.user.id;
  await accessory.save();

  logger.info('Accessory deleted successfully', {
    accessoryId: accessory._id,
    deletedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    null,
    'Accessory deleted successfully'
  );
});

// ======================================================
// ACTIVATE ACCESSORY
// ======================================================

export const activateAccessory = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const accessory = await Accessory.findOne({
    _id: id,
    dealer: req.user.dealerId,
    isDeleted: false,
  });

  if (!accessory) {
    throw new AppError('Accessory not found', 404, 'RES_001');
  }

  accessory.status = 'ACTIVE';
  await accessory.save();

  logger.info('Accessory activated successfully', {
    accessoryId: accessory._id,
    activatedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    accessory,
    'Accessory activated successfully'
  );
});

// ======================================================
// DEACTIVATE ACCESSORY
// ======================================================

export const deactivateAccessory = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const accessory = await Accessory.findOne({
    _id: id,
    dealer: req.user.dealerId,
    isDeleted: false,
  });

  if (!accessory) {
    throw new AppError('Accessory not found', 404, 'RES_001');
  }

  accessory.status = 'INACTIVE';
  await accessory.save();

  logger.info('Accessory deactivated successfully', {
    accessoryId: accessory._id,
    deactivatedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    accessory,
    'Accessory deactivated successfully'
  );
});

// ======================================================
// SEARCH ACCESSORIES
// ======================================================

export const searchAccessories = asyncHandler(async (req, res, next) => {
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
    { accessoryName: { $regex: q, $options: 'i' } },
    { accessoryCode: { $regex: q, $options: 'i' } },
  ];

  const accessories = await Accessory.find(filter)
    .limit(limit)
    .select('accessoryName accessoryCode sellingPrice hsn')
    .lean();

  return ResponseBuilder.success(
    res,
    accessories,
    'Accessories retrieved successfully'
  );
});

// ======================================================
// EXPORT
// ======================================================

export default {
  listAccessories,
  createAccessory,
  getAccessory,
  updateAccessory,
  deleteAccessory,
  activateAccessory,
  deactivateAccessory,
  searchAccessories,
};