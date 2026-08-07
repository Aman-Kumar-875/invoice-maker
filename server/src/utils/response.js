export const sendSuccess = (res, data, message = 'Success', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

export const sendError = (res, message, statusCode = 400, errorCode = 'SYS_001') => {
  return res.status(statusCode).json({
    success: false,
    message,
    errorCode,
  });
};

export default { sendSuccess, sendError };
