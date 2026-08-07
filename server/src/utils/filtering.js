/**
 * Filtering Utility
 *
 * Provides consistent filtering across all list APIs.
 * Supports field-level filtering, date ranges, and search.
 */

import { QUERY_PARAMS } from '../constants/apiStandards.js';

// ======================================================
// FILTER HELPERS
// ======================================================

/**
 * Parse filter parameters from query
 */
export const parseFilters = (query, allowedFilters = []) => {
  const filters = {};
  const searchTerm = query[QUERY_PARAMS.SEARCH]?.trim();
  const startDate = query[QUERY_PARAMS.START_DATE];
  const endDate = query[QUERY_PARAMS.END_DATE];

  // Parse allowed filters
  for (const field of allowedFilters) {
    if (query[field] !== undefined) {
      filters[field] = query[field];
    }
  }

  return {
    filters,
    search: searchTerm || null,
    startDate: startDate ? new Date(startDate) : null,
    endDate: endDate ? new Date(endDate) : null,
  };
};

/**
 * Build MongoDB filter object
 */
export const buildMongoFilter = (baseFilter, filters, searchFields = [], searchTerm = null, dateField = null, startDate = null, endDate = null) => {
  const mongoFilter = { ...baseFilter };

  // Add field filters
  for (const [field, value] of Object.entries(filters)) {
    if (value !== undefined && value !== null && value !== '') {
      mongoFilter[field] = value;
    }
  }

  // Add search (text search on specified fields)
  if (searchTerm && searchFields.length > 0) {
    mongoFilter.$or = searchFields.map(field => ({
      [field]: { $regex: searchTerm, $options: 'i' }
    }));
  }

  // Add date range filter
  if (startDate || endDate) {
    if (dateField) {
      mongoFilter[dateField] = {};
      if (startDate) mongoFilter[dateField].$gte = startDate;
      if (endDate) mongoFilter[dateField].$lte = endDate;
    }
  }

  return mongoFilter;
};

/**
 * Validate sort field
 */
export const validateSortField = (sortBy, allowedSortFields = []) => {
  if (!sortBy) return null;
  
  // Check if sort field is allowed
  if (allowedSortFields.length > 0 && !allowedSortFields.includes(sortBy)) {
    throw new Error(`Invalid sort field: ${sortBy}. Allowed fields: ${allowedSortFields.join(', ')}`);
  }
  
  return sortBy;
};

/**
 * Parse sort parameters
 */
export const parseSortParams = (query, allowedSortFields = []) => {
  const sortBy = query[QUERY_PARAMS.SORT_BY];
  const sortOrder = query[QUERY_PARAMS.SORT_ORDER]?.toLowerCase();

  // Validate sort field
  const validatedSortBy = validateSortField(sortBy, allowedSortFields);

  // Validate sort order
  if (sortOrder && !['asc', 'desc'].includes(sortOrder)) {
    throw new Error('Invalid sort order. Use "asc" or "desc"');
  }

  return {
    sortBy: validatedSortBy || 'createdAt',
    sortOrder: sortOrder === 'asc' ? 1 : -1,
  };
};

/**
 * Build MongoDB sort object
 */
export const buildMongoSort = (sortBy, sortOrder) => {
  return { [sortBy]: sortOrder };
};

// ======================================================
// SEARCH HELPERS
// ======================================================

/**
 * Build search regex (with length validation)
 */
export const buildSearchRegex = (searchTerm) => {
  if (!searchTerm || searchTerm.length < 2) {
    return null;
  }

  if (searchTerm.length > 100) {
    throw new Error('Search term cannot exceed 100 characters');
  }

  // Escape special regex characters
  const escaped = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  
  return { $regex: escaped, $options: 'i' };
};

/**
 * Build search filter for multiple fields
 */
export const buildSearchFilter = (searchTerm, fields) => {
  if (!searchTerm || fields.length === 0) {
    return null;
  }

  const regex = buildSearchRegex(searchTerm);
  if (!regex) return null;

  return {
    $or: fields.map(field => ({ [field]: regex }))
  };
};

// ======================================================
// ADVANCED FILTERING
// ======================================================

/**
 * Parse advanced filter operators
 * Supports: eq, ne, gt, gte, lt, lte, in, nin
 */
export const parseAdvancedFilter = (filterString) => {
  try {
    const filters = JSON.parse(filterString);
    const mongoFilter = {};

    for (const [field, condition] of Object.entries(filters)) {
      if (typeof condition === 'object' && condition !== null) {
        // Handle operators: { "field": { "gt": 100 } }
        for (const [operator, value] of Object.entries(condition)) {
          const mongoOperator = `$${operator}`;
          mongoFilter[field] = { ...mongoFilter[field], [mongoOperator]: value };
        }
      } else {
        // Handle equality: { "field": "value" }
        mongoFilter[field] = condition;
      }
    }

    return mongoFilter;
  } catch (error) {
    throw new Error('Invalid filter format. Use JSON format.');
  }
};

// ======================================================
// FILTER BUILDERS FOR COMMON RESOURCES
// ======================================================

/**
 * Build invoice filters
 */
export const buildInvoiceFilters = (filters, search, startDate, endDate) => {
  const mongoFilter = {};

  // Field filters
  if (filters.status) mongoFilter.status = filters.status;
  if (filters.paymentStatus) mongoFilter['payment.paymentStatus'] = filters.paymentStatus;
  if (filters.financialYear) mongoFilter.financialYear = filters.financialYear;

  // Search fields
  const searchFields = [
    'invoiceNumber',
    'customer.fullName',
    'customer.mobile',
    'tractor.chassisNumber',
    'tractor.engineNumber',
  ];

  if (search) {
    mongoFilter.$or = searchFields.map(field => ({
      [field]: { $regex: search, $options: 'i' }
    }));
  }

  // Date range
  if (startDate || endDate) {
    mongoFilter.invoiceDate = {};
    if (startDate) mongoFilter.invoiceDate.$gte = startDate;
    if (endDate) mongoFilter.invoiceDate.$lte = endDate;
  }

  return mongoFilter;
};

/**
 * Build product filters
 */
export const buildProductFilters = (filters, search) => {
  const mongoFilter = {};

  // Field filters
  if (filters.status) mongoFilter.status = filters.status;
  if (filters.brand) mongoFilter.brand = { $regex: filters.brand, $options: 'i' };
  if (filters.category) mongoFilter.category = filters.category;

  // Search fields
  const searchFields = ['productName', 'productCode', 'brand', 'model', 'hsn'];

  if (search) {
    mongoFilter.$or = searchFields.map(field => ({
      [field]: { $regex: search, $options: 'i' }
    }));
  }

  return mongoFilter;
};

/**
 * Build user filters
 */
export const buildUserFilters = (filters, search) => {
  const mongoFilter = {};

  // Field filters
  if (filters.status) mongoFilter.status = filters.status;
  if (filters.role) mongoFilter.role = filters.role;

  // Search fields
  const searchFields = ['fullName', 'email', 'mobile'];

  if (search) {
    mongoFilter.$or = searchFields.map(field => ({
      [field]: { $regex: search, $options: 'i' }
    }));
  }

  return mongoFilter;
};

// ======================================================
// EXPORT
// ======================================================

export default {
  parseFilters,
  buildMongoFilter,
  validateSortField,
  parseSortParams,
  buildMongoSort,
  buildSearchRegex,
  buildSearchFilter,
  parseAdvancedFilter,
  buildInvoiceFilters,
  buildProductFilters,
  buildUserFilters,
};