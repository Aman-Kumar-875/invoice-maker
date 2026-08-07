import * as masterService from './master.service.js';
import { successResponse, createdResponse, paginatedResponse } from '../../utils/response.js';
import { buildPaginationMeta } from '../../utils/pagination.js';
import { logAudit } from '../../utils/auditLogger.js';

export const create = async (req, res, next) => {
  try {
    const master = await masterService.createMaster(req.body, req.dealerId);

    await logAudit({
      action: 'create_master',
      resource: `Master-${req.body.type}`,
      resourceId: master._id,
      details: `Created ${req.body.type}: ${master.name}`,
      req,
    });

    return createdResponse(res, master, `${req.body.type} created successfully`);
  } catch (error) {
    next(error);
  }
};

export const get = async (req, res, next) => {
  try {
    const master = await masterService.getMaster(req.params.id, req.dealerId);
    return successResponse(res, master);
  } catch (error) {
    next(error);
  }
};

export const update = async (req, res, next) => {
  try {
    const master = await masterService.updateMaster(req.params.id, req.dealerId, req.body);

    await logAudit({
      action: 'edit_master',
      resource: `Master-${master.type}`,
      resourceId: master._id,
      details: `Updated ${master.type}: ${master.name}`,
      req,
    });

    return successResponse(res, master, 'Updated successfully');
  } catch (error) {
    next(error);
  }
};

export const list = async (req, res, next) => {
  try {
    const { page, limit, skip } = req.pagination;
    const { type, search, isActive } = req.query;

    const { masters, total } = await masterService.listMasters({
      dealerId: req.dealerId,
      type,
      page,
      limit,
      skip,
      search,
      isActive,
    });

    return paginatedResponse(res, masters, buildPaginationMeta(page, limit, total));
  } catch (error) {
    next(error);
  }
};

export const listActive = async (req, res, next) => {
  try {
    const { type } = req.params;
    const masters = await masterService.getActiveByType(req.dealerId, type);
    return successResponse(res, masters);
  } catch (error) {
    next(error);
  }
};