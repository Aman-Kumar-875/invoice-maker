/**
 * Product Controller
 *
 * Handles product management operations.
 * Dealer Admin can manage products within their dealer.
 * Invoice Users can view products.
 */

import { MESSAGES, HTTP_STATUS, ERROR_CODES } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { AppError } from '../../utils/AppError.js';
import logger from '../../logger/index.js';
import Product from '../../models/Product.js';

// ======================================================
// LIST PRODUCTS
// ======================================================

export const listProducts = asyncHandler(async (req, res, next) => {
  const { page, limit } = req.pagination;
  const { search, status, brand, category } = req.filters;
  const { sortBy, sortOrder } = req.sort;

  // Build filter - products belong to authenticated user's dealer
  const filter = {
    isDeleted: false,
    dealer: req.user.dealerId,
  };

  if (search) {
    filter.$or = [
      { productName: { $regex: search, $options: 'i' } },
      { productCode: { $regex: search, $options: 'i' } },
      { brand: { $regex: search, $options: 'i' } },
      { model: { $regex: search, $options: 'i' } },
      { hsn: { $regex: search, $options: 'i' } },
    ];
  }

  if (status) filter.status = status;
  if (brand) filter.brand = { $regex: brand, $options: 'i' };
  if (category) filter.category = category;

  // Build sort
  const sort = { [sortBy]: sortOrder };

  // Execute query
  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
  ]);

  return ResponseBuilder.paginated(
    res,
    products,
    page,
    limit,
    total,
    'Products retrieved successfully'
  );
});

// ======================================================
// CREATE PRODUCT
// ======================================================

export const createProduct = asyncHandler(async (req, res, next) => {
  const productData = req.body;

  // Set dealer from authenticated user
  productData.dealer = req.user.dealerId;

  // Check if product code already exists
  if (productData.productCode) {
    const existingProduct = await Product.findOne({
      productCode: productData.productCode,
      isDeleted: false,
    });

    if (existingProduct) {
      throw new AppError('Product code already exists', 409, 'RES_002');
    }
  }

  // Create product
  const product = await Product.create(productData);

  logger.info('Product created successfully', {
    productId: product._id,
    productName: product.productName,
    dealerId: product.dealer,
    createdBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    product,
    'Product created successfully',
    HTTP_STATUS.CREATED
  );
});

// ======================================================
// GET PRODUCT
// ======================================================

export const getProduct = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const product = await Product.findOne({
    _id: id,
    dealer: req.user.dealerId,
    isDeleted: false,
  });

  if (!product) {
    throw new AppError('Product not found', 404, 'RES_001');
  }

  return ResponseBuilder.success(
    res,
    product,
    'Product retrieved successfully'
  );
});

// ======================================================
// UPDATE PRODUCT
// ======================================================

export const updateProduct = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const updateData = req.body;

  // Find product
  const product = await Product.findOne({
    _id: id,
    dealer: req.user.dealerId,
    isDeleted: false,
  });

  if (!product) {
    throw new AppError('Product not found', 404, 'RES_001');
  }

  // Check if product code is being changed
  if (updateData.productCode && updateData.productCode !== product.productCode) {
    const existingProduct = await Product.findOne({
      productCode: updateData.productCode,
      isDeleted: false,
      _id: { $ne: id },
    });

    if (existingProduct) {
      throw new AppError('Product code already exists', 409, 'RES_002');
    }
  }

  // Update product
  Object.assign(product, updateData);
  await product.save();

  logger.info('Product updated successfully', {
    productId: product._id,
    updatedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    product,
    'Product updated successfully'
  );
});

// ======================================================
// DELETE PRODUCT (Soft Delete)
// ======================================================

export const deleteProduct = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const product = await Product.findOne({
    _id: id,
    dealer: req.user.dealerId,
    isDeleted: false,
  });

  if (!product) {
    throw new AppError('Product not found', 404, 'RES_001');
  }

  // Soft delete
  product.isDeleted = true;
  product.deletedAt = new Date();
  product.deletedBy = req.user.id;
  await product.save();

  logger.info('Product deleted successfully', {
    productId: product._id,
    deletedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    null,
    'Product deleted successfully'
  );
});

// ======================================================
// ACTIVATE PRODUCT
// ======================================================

export const activateProduct = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const product = await Product.findOne({
    _id: id,
    dealer: req.user.dealerId,
    isDeleted: false,
  });

  if (!product) {
    throw new AppError('Product not found', 404, 'RES_001');
  }

  product.status = 'ACTIVE';
  await product.save();

  logger.info('Product activated successfully', {
    productId: product._id,
    activatedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    product,
    'Product activated successfully'
  );
});

// ======================================================
// DEACTIVATE PRODUCT
// ======================================================

export const deactivateProduct = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const product = await Product.findOne({
    _id: id,
    dealer: req.user.dealerId,
    isDeleted: false,
  });

  if (!product) {
    throw new AppError('Product not found', 404, 'RES_001');
  }

  product.status = 'INACTIVE';
  await product.save();

  logger.info('Product deactivated successfully', {
    productId: product._id,
    deactivatedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    product,
    'Product deactivated successfully'
  );
});

// ======================================================
// SEARCH PRODUCTS
// ======================================================

export const searchProducts = asyncHandler(async (req, res, next) => {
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
    { productName: { $regex: q, $options: 'i' } },
    { productCode: { $regex: q, $options: 'i' } },
    { brand: { $regex: q, $options: 'i' } },
    { model: { $regex: q, $options: 'i' } },
  ];

  const products = await Product.find(filter)
    .limit(limit)
    .select('productName productCode brand model sellingPrice hsn')
    .lean();

  return ResponseBuilder.success(
    res,
    products,
    'Products retrieved successfully'
  );
});

// ======================================================
// BULK IMPORT PRODUCTS
// ======================================================

export const bulkImportProducts = asyncHandler(async (req, res, next) => {
  const { records } = req.body;

  if (!Array.isArray(records) || records.length === 0) {
    throw new AppError('Records array is required', 400, 'VAL_001');
  }

  const results = {
    total: records.length,
    successful: 0,
    failed: 0,
    errors: [],
  };

  for (let i = 0; i < records.length; i++) {
    const record = records[i];
    const rowNumber = i + 1;

    try {
      // Validate required fields
      if (!record.productName) {
        throw new AppError('Product name is required', 400, 'VAL_001');
      }

      // Set dealer
      record.dealer = req.user.dealerId;

      // Check for duplicate product code
      if (record.productCode) {
        const existing = await Product.findOne({
          productCode: record.productCode,
          isDeleted: false,
        });

        if (existing) {
          throw new AppError('Product code already exists', 409, 'RES_002');
        }
      }

      // Create product
      await Product.create(record);
      results.successful++;
    } catch (error) {
      results.failed++;
      results.errors.push({
        row: rowNumber,
        record: record,
        error: error.message,
        errorCode: error.errorCode || 'UNKNOWN_ERROR',
      });

      // Stop if too many errors
      if (results.errors.length >= 100) {
        logger.warn('Bulk import stopped: max errors reached', {
          total: results.total,
          successful: results.successful,
          failed: results.failed,
        });
        break;
      }
    }
  }

  logger.info('Bulk import completed', {
    total: results.total,
    successful: results.successful,
    failed: results.failed,
    userId: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    results,
    'Import completed'
  );
});

// ======================================================
// EXPORT
// ======================================================

export default {
  listProducts,
  createProduct,
  getProduct,
  updateProduct,
  deleteProduct,
  activateProduct,
  deactivateProduct,
  searchProducts,
  bulkImportProducts,
};