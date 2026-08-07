import { parsePagination, parseSort, parseSearch } from '../utils/pagination.js';

/**
 * Middleware to parse pagination, sort, and search from query params.
 * Attaches parsed values to req.pagination, req.sort, req.search.
 */
export const parsePagination = (req, _res, next) => {
  const { page, limit, skip } = parsePagination(req.query);
  req.pagination = { page, limit, skip };
  req.sort = parseSort(req.query);
  req.search = req.query.search || '';
  next();
};