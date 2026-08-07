import * as invoiceService from './invoice.service.js';
import { successResponse, createdResponse, paginatedResponse } from '../../utils/response.js';
import { buildPaginationMeta } from '../../utils/pagination.js';
import { logAudit } from '../../utils/auditLogger.js';

export const create = async (req, res, next) => {
  try {
    const invoice = await invoiceService.createInvoice(req.body, req.dealerId, req.user._id);

    await logAudit({
      action: 'create_invoice',
      resource: 'Invoice',
      resourceId: invoice._id,
      details: `Created invoice ${invoice.invoiceNumber} for ${invoice.customer.name}`,
      req,
    });

    return createdResponse(res, invoice, `Invoice ${invoice.invoiceNumber} created successfully`);
  } catch (error) {
    next(error);
  }
};

export const get = async (req, res, next) => {
  try {
    const invoice = await invoiceService.getInvoice(req.params.id, req.dealerId);
    return successResponse(res, invoice);
  } catch (error) {
    next(error);
  }
};

export const update = async (req, res, next) => {
  try {
    const invoice = await invoiceService.updateInvoice(req.params.id, req.dealerId, req.user._id, req.body);

    await logAudit({
      action: 'edit_invoice',
      resource: 'Invoice',
      resourceId: invoice._id,
      details: `Edited invoice ${invoice.invoiceNumber}`,
      req,
    });

    return successResponse(res, invoice, 'Invoice updated successfully');
  } catch (error) {
    next(error);
  }
};

export const list = async (req, res, next) => {
  try {
    const { page, limit, skip } = req.pagination;
    const search = req.query.search || '';

    const { invoices, total } = await invoiceService.listInvoices({
      dealerId: req.dealerId,
      page,
      limit,
      skip,
      search,
      sort: req.sort,
    });

    return paginatedResponse(res, invoices, buildPaginationMeta(page, limit, total));
  } catch (error) {
    next(error);
  }
};

export const getByNumber = async (req, res, next) => {
  try {
    const invoice = await invoiceService.getInvoiceByNumber(req.params.invoiceNumber, req.dealerId);
    return successResponse(res, invoice);
  } catch (error) {
    next(error);
  }
};