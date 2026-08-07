import config from '../config/index.js';

/**
 * Parse pagination parameters from query string.
 */
export const parsePagination = (query) => {
  const page = Math.max(1, parseInt(query.page, 10) || config.pagination.defaultPage);
  const limit = Math.min(
    config.pagination.maxLimit,
    Math.max(1, parseInt(query.limit, 10) || config.pagination.defaultLimit)
  );
  const skip = (page - 1) * limit;

  return { page, limit, skip };
};

/**
 * Build pagination metadata for response.
 */
export const buildPaginationMeta = (page, limit, total) => {
  const totalPages = Math.ceil(total / limit);

  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
};

/**
 * Parse sort parameters from query string.
 * Defaults to createdAt descending.
 */
export const parseSort = (query, defaultSort = '-createdAt') => {
  const sort = query.sort || defaultSort;
  const sortObj = {};

  const fields = sort.split(',');
  for (const field of fields) {
    if (field.startsWith('-')) {
      sortObj[field.substring(1)] = -1;
    } else {
      sortObj[field] = 1;
    }
  }

  return sortObj;
};

/**
 * Parse search/filter query.
 */
export const parseSearch = (query, searchFields = []) => {
  const search = query.search || '';
  if (!search || searchFields.length === 0) return {};

  const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  return {
    $or: searchFields.map((field) => ({ [field]: regex })),
  };
};