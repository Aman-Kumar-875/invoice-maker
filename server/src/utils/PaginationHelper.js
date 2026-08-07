import { PAGINATION } from '../constants/index.js';

class PaginationHelper {
  /**
   * Parse and validate pagination parameters from query string.
   */
  static parse(query) {
    const page = Math.max(1, parseInt(query.page, 10) || PAGINATION.DEFAULT_PAGE);
    const limit = Math.min(
      PAGINATION.MAX_LIMIT,
      Math.max(1, parseInt(query.limit, 10) || PAGINATION.DEFAULT_LIMIT)
    );
    const skip = (page - 1) * limit;

    return { page, limit, skip };
  }

  /**
   * Build pagination metadata for API response.
   */
  static buildMeta(page, limit, total) {
    const totalPages = Math.ceil(total / limit);

    return {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    };
  }

  /**
   * Parse sort parameter from query.
   * Supports comma-separated fields, prefixed with - for descending.
   * Example: '-createdAt,name' -> { createdAt: -1, name: 1 }
   */
  static parseSort(query, defaultSort = '-createdAt') {
    const sortStr = query.sort || defaultSort;
    const sortObj = {};

    const fields = sortStr.split(',');
    for (const field of fields) {
      const trimmed = field.trim();
      if (!trimmed) continue;

      if (trimmed.startsWith('-')) {
        sortObj[trimmed.substring(1)] = -1;
      } else if (trimmed.startsWith('+')) {
        sortObj[trimmed.substring(1)] = 1;
      } else {
        sortObj[trimmed] = 1;
      }
    }

    return sortObj;
  }

  /**
   * Build search filter for MongoDB text search across multiple fields.
   */
  static buildSearchFilter(search, searchFields = []) {
    if (!search || searchFields.length === 0) return {};

    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');

    return {
      $or: searchFields.map((field) => ({ [field]: regex })),
    };
  }
}

export default PaginationHelper;