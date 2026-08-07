/**
 * Pagination Utility
 *
 * Provides consistent pagination across all list APIs.
 * Supports cursor-based and offset-based pagination.
 */

// ======================================================
// PAGINATION HELPERS
// ======================================================

/**
 * Build pagination metadata
 */
export const buildPaginationMeta = (page, limit, total) => {
  const totalPages = Math.ceil(total / limit);
  
  return {
    page,
    limit,
    totalRecords: total,
    totalPages,
    hasNext: page < totalPages,
    hasPrevious: page > 1,
  };
};

/**
 * Parse pagination parameters from query
 */
export const parsePaginationParams = (query) => {
  const page = parseInt(query.page) || 1;
  const limit = parseInt(query.limit) || 20;

  // Validate
  if (page <= 0) {
    throw new Error('Page must be greater than 0');
  }

  if (limit <= 0) {
    throw new Error('Limit must be greater than 0');
  }

  if (limit > 100) {
    throw new Error('Limit cannot exceed 100');
  }

  return { page, limit };
};

/**
 * Calculate skip value for MongoDB queries
 */
export const calculateSkip = (page, limit) => {
  return (page - 1) * limit;
};

/**
 * Build paginated response
 */
export const buildPaginatedResponse = (data, page, limit, total, message = 'Data retrieved successfully') => {
  return {
    success: true,
    message,
    data,
    meta: buildPaginationMeta(page, limit, total),
  };
};

// ======================================================
// CURSOR-BASED PAGINATION (for large datasets)
// ======================================================

/**
 * Build cursor-based pagination metadata
 */
export const buildCursorPaginationMeta = (hasMore, nextCursor = null, prevCursor = null) => {
  return {
    hasMore,
    nextCursor,
    prevCursor,
  };
};

/**
 * Parse cursor from query
 */
export const parseCursor = (cursor) => {
  if (!cursor) return null;
  
  try {
    // Cursor is base64 encoded JSON
    const decoded = Buffer.from(cursor, 'base64').toString('utf-8');
    return JSON.parse(decoded);
  } catch (error) {
    return null;
  }
};

/**
 * Generate cursor from last document
 */
export const generateCursor = (document) => {
  const cursorData = {
    id: document._id.toString(),
    createdAt: document.createdAt,
  };
  
  return Buffer.from(JSON.stringify(cursorData)).toString('base64');
};

// ======================================================
// EXPORT
// ======================================================

export default {
  buildPaginationMeta,
  parsePaginationParams,
  calculateSkip,
  buildPaginatedResponse,
  buildCursorPaginationMeta,
  parseCursor,
  generateCursor,
};