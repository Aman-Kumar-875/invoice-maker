/**
 * Module Template - Controller
 *
 * Controllers only handle request/response.
 * No business logic here.
 * Delegate to service layer.
 */

import asyncHandler from '../../utils/asyncHandler.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';

/**
 * @description Template controller factory
 * @param {Object} service - The service instance for this module
 */
export const createController = (service) => {
  const create = asyncHandler(async (req, res, next) => {
    const data = { ...req.body, dealerId: req.dealerId };
    const result = await service.create(data);
    return ResponseBuilder.created(res, result, 'Created successfully');
  });

  const getById = asyncHandler(async (req, res, next) => {
    const result = await service.getById(req.params.id);
    return ResponseBuilder.success(res, result);
  });

  const update = asyncHandler(async (req, res, next) => {
    const result = await service.update(req.params.id, req.body);
    return ResponseBuilder.success(res, result, 'Updated successfully');
  });

  const list = asyncHandler(async (req, res, next) => {
    const { page, limit, skip } = req.pagination;
    const filter = { dealerId: req.dealerId };
    const { data, total } = await service.list(filter, { page, limit, skip }, req.sort);

    return ResponseBuilder.paginated(res, data, {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    });
  });

  const remove = asyncHandler(async (req, res, next) => {
    await service.delete(req.params.id);
    return ResponseBuilder.success(res, null, 'Deleted successfully');
  });

  return { create, getById, update, list, remove };
};

export default createController;