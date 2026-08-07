/**
 * Color Controller
 *
 * Handles color management operations.
 * Dealer Admin can manage colors within their dealer.
 * Invoice Users can view colors.
 */

import { MESSAGES, HTTP_STATUS, ERROR_CODES } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { AppError } from '../../utils/AppError.js';
import logger from '../../logger/index.js';
import Color from '../../models/Color.js';

// ======================================================
// LIST COLORS
// ======================================================

export const listColors = asyncHandler(async (req, res, next) => {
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
      { colorName: { $regex: search, $options: 'i' } },
      { colorCode: { $regex: search, $options: 'i' } },
    ];
  }

  if (status) filter.status = status;

  // Build sort
  const sort = { [sortBy]: sortOrder };

  // Execute query
  const [colors, total] = await Promise.all([
    Color.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Color.countDocuments(filter),
  ]);

  return ResponseBuilder.paginated(
    res,
    colors,
    page,
    limit,
    total,
    'Colors retrieved successfully'
  );
});

// ======================================================
// CREATE COLOR
// ======================================================

export const createColor = asyncHandler(async (req, res, next) => {
  const colorData = req.body;

  // Set dealer from authenticated user
  colorData.dealer = req.user.dealerId;

  // Check if color code already exists
  if (colorData.colorCode) {
    const existingColor = await Color.findOne({
      colorCode: colorData.colorCode,
      isDeleted: false,
    });

    if (existingColor) {
      throw new AppError('Color code already exists', 409, 'RES_002');
    }
  }

  // Create color
  const color = await Color.create(colorData);

  logger.info('Color created successfully', {
    colorId: color._id,
    colorName: color.colorName,
    dealerId: color.dealer,
    createdBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    color,
    'Color created successfully',
    HTTP_STATUS.CREATED
  );
});

// ======================================================
// GET COLOR
// ======================================================

export const getColor = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const color = await Color.findOne({
    _id: id,
    dealer: req.user.dealerId,
    isDeleted: false,
  });

  if (!color) {
    throw new AppError('Color not found', 404, 'RES_001');
  }

  return ResponseBuilder.success(
    res,
    color,
    'Color retrieved successfully'
  );
});

// ======================================================
// UPDATE COLOR
// ======================================================

export const updateColor = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const updateData = req.body;

  // Find color
  const color = await Color.findOne({
    _id: id,
    dealer: req.user.dealerId,
    isDeleted: false,
  });

  if (!color) {
    throw new AppError('Color not found', 404, 'RES_001');
  }

  // Check if color code is being changed
  if (updateData.colorCode && updateData.colorCode !== color.colorCode) {
    const existingColor = await Color.findOne({
      colorCode: updateData.colorCode,
      isDeleted: false,
      _id: { $ne: id },
    });

    if (existingColor) {
      throw new AppError('Color code already exists', 409, 'RES_002');
    }
  }

  // Update color
  Object.assign(color, updateData);
  await color.save();

  logger.info('Color updated successfully', {
    colorId: color._id,
    updatedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    color,
    'Color updated successfully'
  );
});

// ======================================================
// DELETE COLOR (Soft Delete)
// ======================================================

export const deleteColor = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const color = await Color.findOne({
    _id: id,
    dealer: req.user.dealerId,
    isDeleted: false,
  });

  if (!color) {
    throw new AppError('Color not found', 404, 'RES_001');
  }

  // Soft delete
  color.isDeleted = true;
  color.deletedAt = new Date();
  color.deletedBy = req.user.id;
  await color.save();

  logger.info('Color deleted successfully', {
    colorId: color._id,
    deletedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    null,
    'Color deleted successfully'
  );
});

// ======================================================
// ACTIVATE COLOR
// ======================================================

export const activateColor = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const color = await Color.findOne({
    _id: id,
    dealer: req.user.dealerId,
    isDeleted: false,
  });

  if (!color) {
    throw new AppError('Color not found', 404, 'RES_001');
  }

  color.status = 'ACTIVE';
  await color.save();

  logger.info('Color activated successfully', {
    colorId: color._id,
    activatedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    color,
    'Color activated successfully'
  );
});

// ======================================================
// DEACTIVATE COLOR
// ======================================================

export const deactivateColor = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const color = await Color.findOne({
    _id: id,
    dealer: req.user.dealerId,
    isDeleted: false,
  });

  if (!color) {
    throw new AppError('Color not found', 404, 'RES_001');
  }

  color.status = 'INACTIVE';
  await color.save();

  logger.info('Color deactivated successfully', {
    colorId: color._id,
    deactivatedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    color,
    'Color deactivated successfully'
  );
});

// ======================================================
// SEARCH COLORS
// ======================================================

export const searchColors = asyncHandler(async (req, res, next) => {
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
    { colorName: { $regex: q, $options: 'i' } },
    { colorCode: { $regex: q, $options: 'i' } },
  ];

  const colors = await Color.find(filter)
    .limit(limit)
    .select('colorName colorCode')
    .lean();

  return ResponseBuilder.success(
    res,
    colors,
    'Colors retrieved successfully'
  );
});

// ======================================================
// EXPORT
// ======================================================

export default {
  listColors,
  createColor,
  getColor,
  updateColor,
  deleteColor,
  activateColor,
  deactivateColor,
  searchColors,
};