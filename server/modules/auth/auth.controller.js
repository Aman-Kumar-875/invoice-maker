import * as authService from './auth.service.js';
import { successResponse, createdResponse, paginatedResponse } from '../../utils/response.js';
import { buildPaginationMeta } from '../../utils/pagination.js';
import { logAudit } from '../../utils/auditLogger.js';

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await authService.loginUser({ email, password });

    await logAudit({
      action: 'login',
      resource: 'User',
      resourceId: result.user._id,
      details: `User ${result.user.email} logged in`,
      req,
    });

    return successResponse(res, result, 'Login successful');
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const user = await authService.getProfile(req.user._id);
    return successResponse(res, user);
  } catch (error) {
    next(error);
  }
};

export const createUser = async (req, res, next) => {
  try {
    const user = await authService.createUser({
      ...req.body,
      dealerId: req.dealerId,
    });

    await logAudit({
      action: 'create_user',
      resource: 'User',
      resourceId: user._id,
      details: `Created user ${user.email} with role ${user.role}`,
      req,
    });

    return createdResponse(res, user, 'User created successfully');
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await authService.updateUser(id, req.body);

    await logAudit({
      action: 'edit_user',
      resource: 'User',
      resourceId: user._id,
      details: `Updated user ${user.email}`,
      req,
    });

    return successResponse(res, user, 'User updated successfully');
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    await authService.changePassword(req.user._id, currentPassword, newPassword);
    return successResponse(res, null, 'Password changed successfully');
  } catch (error) {
    next(error);
  }
};

export const listUsers = async (req, res, next) => {
  try {
    const { page, limit, skip } = req.pagination;
    const search = req.query.search || '';
    const { users, total } = await authService.listUsers({
      dealerId: req.dealerId,
      page,
      limit,
      skip,
      search,
    });

    return paginatedResponse(res, users, buildPaginationMeta(page, limit, total));
  } catch (error) {
    next(error);
  }
};