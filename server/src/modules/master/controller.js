/**
 * Master Controller
 *
 * Handles master data management operations.
 * Provides unified interface for managing products, customers, banks, transport, states, HSN codes.
 * Super Admin manages global masters.
 * Dealer Admin manages dealer-specific masters.
 */

import { MESSAGES, HTTP_STATUS, ERROR_CODES } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { AppError } from '../../utils/AppError.js';
import logger from '../../logger/index.js';
import Master from '../../models/Master.js';
import State from '../../models/State.js';

// ======================================================
// LIST MASTERS
// ======================================================

export const listMasters = asyncHandler(async (req, res, next) => {
  const { page, limit } = req.pagination;
  const { search, type, status } = req.filters;
  const { sortBy, sortOrder } = req.sort;

  // Build filter
  const filter = {
    isDeleted: false,
  };

  // Super admin can see all, others see only their dealer's masters
  if (req.user.role !== 'super_admin') {
    filter.dealer = req.user.dealerId;
  }

  if (type) filter.type = type;
  if (status) filter.status = status;

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { code: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  // Build sort
  const sort = { [sortBy]: sortOrder };

  // Execute query
  const [masters, total] = await Promise.all([
    Master.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Master.countDocuments(filter),
  ]);

  return ResponseBuilder.paginated(
    res,
    masters,
    page,
    limit,
    total,
    'Masters retrieved successfully'
  );
});

// ======================================================
// CREATE MASTER
// ======================================================

export const createMaster = asyncHandler(async (req, res, next) => {
  const masterData = req.body;

  // Set dealer for non-super-admin
  if (req.user.role !== 'super_admin') {
    masterData.dealer = req.user.dealerId;
  }

  // Check if code already exists within dealer
  if (masterData.code) {
    const existingMaster = await Master.findOne({
      code: masterData.code,
      type: masterData.type,
      isDeleted: false,
      ...(masterData.dealer ? { dealer: masterData.dealer } : {}),
    });

    if (existingMaster) {
      throw new AppError('Master code already exists', 409, 'RES_002');
    }
  }

  // Create master
  const master = await Master.create(masterData);

  logger.info('Master created successfully', {
    masterId: master._id,
    type: master.type,
    name: master.name,
    dealerId: master.dealer,
    createdBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    master,
    'Master created successfully',
    HTTP_STATUS.CREATED
  );
});

// ======================================================
// GET MASTER
// ======================================================

export const getMaster = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  // Build filter
  const filter = {
    _id: id,
    isDeleted: false,
  };

  // Non-super-admin can only view their dealer's masters
  if (req.user.role !== 'super_admin') {
    filter.dealer = req.user.dealerId;
  }

  const master = await Master.findOne(filter);

  if (!master) {
    throw new AppError('Master not found', 404, 'RES_001');
  }

  return ResponseBuilder.success(
    res,
    master,
    'Master retrieved successfully'
  );
});

// ======================================================
// UPDATE MASTER
// ======================================================

export const updateMaster = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const updateData = req.body;

  // Build filter
  const filter = {
    _id: id,
    isDeleted: false,
  };

  // Non-super-admin can only update their dealer's masters
  if (req.user.role !== 'super_admin') {
    filter.dealer = req.user.dealerId;
  }

  // Find master
  const master = await Master.findOne(filter);
  if (!master) {
    throw new AppError('Master not found', 404, 'RES_001');
  }

  // Check if code is being changed
  if (updateData.code && updateData.code !== master.code) {
    const existingMaster = await Master.findOne({
      code: updateData.code,
      type: master.type,
      isDeleted: false,
      _id: { $ne: id },
      ...(master.dealer ? { dealer: master.dealer } : {}),
    });

    if (existingMaster) {
      throw new AppError('Master code already exists', 409, 'RES_002');
    }
  }

  // Update master
  Object.assign(master, updateData);
  await master.save();

  logger.info('Master updated successfully', {
    masterId: master._id,
    updatedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    master,
    'Master updated successfully'
  );
});

// ======================================================
// DELETE MASTER (Soft Delete)
// ======================================================

export const deleteMaster = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  // Build filter
  const filter = {
    _id: id,
    isDeleted: false,
  };

  // Non-super-admin can only delete their dealer's masters
  if (req.user.role !== 'super_admin') {
    filter.dealer = req.user.dealerId;
  }

  const master = await Master.findOne(filter);
  if (!master) {
    throw new AppError('Master not found', 404, 'RES_001');
  }

  // Soft delete
  master.isDeleted = true;
  master.deletedAt = new Date();
  master.deletedBy = req.user.id;
  await master.save();

  logger.info('Master deleted successfully', {
    masterId: master._id,
    deletedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    null,
    'Master deleted successfully'
  );
});

// ======================================================
// GET MASTER TYPES
// ======================================================

export const getMasterTypes = asyncHandler(async (req, res, next) => {
  const types = [
    { value: 'product', label: 'Product' },
    { value: 'customer', label: 'Customer' },
    { value: 'bank', label: 'Bank' },
    { value: 'transport', label: 'Transport' },
    { value: 'state', label: 'State' },
    { value: 'hsn', label: 'HSN Code' },
  ];

  return ResponseBuilder.success(
    res,
    types,
    'Master types retrieved successfully'
  );
});

// ======================================================
// GET MASTERS BY TYPE
// ======================================================

export const getMastersByType = asyncHandler(async (req, res, next) => {
  const { type } = req.params;

  // Build filter
  const filter = {
    type,
    isDeleted: false,
    status: 'ACTIVE',
  };

  // Non-super-admin can only view their dealer's masters
  if (req.user.role !== 'super_admin') {
    filter.dealer = req.user.dealerId;
  }

  const masters = await Master.find(filter)
    .sort({ displayOrder: 1, name: 1 })
    .lean();

  return ResponseBuilder.success(
    res,
    masters,
    'Masters retrieved successfully'
  );
});

// ======================================================
// GET STATES (Global Master)
// ======================================================

export const getStates = asyncHandler(async (req, res, next) => {
  const { search } = req.query;

  const filter = {
    isDeleted: false,
    status: 'ACTIVE',
  };

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { stateCode: { $regex: search, $options: 'i' } },
    ];
  }

  const states = await State.find(filter)
    .sort({ displayOrder: 1, name: 1 })
    .lean();

  return ResponseBuilder.success(
    res,
    states,
    'States retrieved successfully'
  );
});

// ======================================================
// GET STATE BY CODE
// ======================================================

export const getStateByCode = asyncHandler(async (req, res, next) => {
  const { code } = req.params;

  const state = await State.findByStateCode(code);

  if (!state) {
    throw new AppError('State not found', 404, 'RES_001');
  }

  return ResponseBuilder.success(
    res,
    state,
    'State retrieved successfully'
  );
});

// ======================================================
// GET STATE BY GST CODE
// ======================================================

export const getStateByGstCode = asyncHandler(async (req, res, next) => {
  const { gstCode } = req.params;

  const state = await State.findByGstCode(gstCode);

  if (!state) {
    throw new AppError('State not found', 404, 'RES_001');
  }

  return ResponseBuilder.success(
    res,
    state,
    'State retrieved successfully'
  );
});

// ======================================================
// EXPORT
// ======================================================

export default {
  listMasters,
  createMaster,
  getMaster,
  updateMaster,
  deleteMaster,
  getMasterTypes,
  getMastersByType,
  getStates,
  getStateByCode,
  getStateByGstCode,
};