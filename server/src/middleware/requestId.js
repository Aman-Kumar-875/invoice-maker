import { randomUUID } from 'crypto';

export const requestIdMiddleware = (req, res, next) => {
  req.requestId = req.headers['x-request-id'] || randomUUID();
  res.setHeader('X-Request-ID', req.requestId);
  next();
};

export default requestIdMiddleware;
