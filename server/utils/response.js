/**
 * Standard API response helpers.
 */

export const successResponse = (res, data, message = 'Success', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

export const paginatedResponse = (res, data, pagination, message = 'Success') => {
  return res.status(200).json({
    success: true,
    message,
    data,
    pagination,
  });
};

export const createdResponse = (res, data, message = 'Created successfully') => {
  return res.status(201).json({
    success: true,
    message,
    data,
  });
};

export const deletedResponse = (res, message = 'Deleted successfully') => {
  return res.status(200).json({
    success: true,
    message,
    data: null,
  });
};