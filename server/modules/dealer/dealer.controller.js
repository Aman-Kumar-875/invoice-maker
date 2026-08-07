import * as dealerService from './dealer.service.js';
import { successResponse, createdResponse, paginatedResponse } from '../../utils/response.js';
import { buildPaginationMeta } from '../../utils/pagination.js';
import { logAudit } from '../../utils/auditLogger.js';

export const create = async (req, res, next) => {
  try {
    const dealer = await dealerService.createDealer(req.body);

    await logAudit({
      action: 'create_dealer',
      resource: 'Dealer',
      resourceId: dealer._id,
      details: `Created dealer ${dealer.name} (${dealer.gstin})`,
      req,
    });

    return createdResponse(res, dealer, 'Dealer created successfully');
  } catch (error) {
    next(error);
  }
};

export const get = async (req, res, next) => {
  try {
    const dealer = await dealerService.getDealer(req.params.id);
    return successResponse(res, dealer);
  } catch (error) {
    next(error);
  }
};

export const update = async (req, res, next) => {
  try {
    const dealer = await dealerService.updateDealer(req.params.id, req.body);

    await logAudit({
      action: 'update_dealer',
      resource: 'Dealer',
      resourceId: dealer._id,
      details: `Updated dealer ${dealer.name}`,
      req,
    });

    return successResponse(res, dealer, 'Dealer updated successfully');
  } catch (error) {
    next(error);
  }
};

export const list = async (req, res, next) => {
  try {
    const { page, limit, skip } = req.pagination;
    const search = req.query.search || '';
    const { dealers, total } = await dealerService.listDealers({ page, limit, skip, search });

    return paginatedResponse(res, dealers, buildPaginationMeta(page, limit, total));
  } catch (error) {
    next(error);
  }
};

export const getMyDealer = async (req, res, next) => {
  try {
    const dealer = await dealerService.getDealer(req.dealerId);
    return successResponse(res, dealer);
  } catch (error) {
    next(error);
  }
};

export const updateMyDealer = async (req, res, next) => {
  try {
    const dealer = await dealerService.updateDealer(req.dealerId, req.body);

    await logAudit({
      action: 'update_settings',
      resource: 'Dealer',
      resourceId: dealer._id,
      details: 'Updated dealer settings',
      req,
    });

    return successResponse(res, dealer, 'Settings updated successfully');
  } catch (error) {
    next(error);
  }
};

export const nextInvoiceNumber = async (req, res, next) => {
  try {
    const invoiceNumber = await dealerService.getNextInvoiceNumber(req.dealerId);
    return successResponse(res, { invoiceNumber });
  } catch (error) {
    next(error);
  }
};