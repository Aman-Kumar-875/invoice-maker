/**
 * Wraps async route handlers to catch errors and forward to error middleware.
 * Eliminates try-catch repetition in controllers.
 */
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

export default asyncHandler;