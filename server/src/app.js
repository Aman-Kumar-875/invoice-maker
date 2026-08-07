/**
 * Express Application
 *
 * Main application entry point.
 * Configures middleware, routes, and error handling.
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import mongoSanitize from 'express-mongo-sanitize';
import xss from 'xss-clean';
import hpp from 'hpp';
import cookieParser from 'cookie-parser';
import multer from 'multer';
import config from './config/index.js';
import { logger } from './logger/index.js';
import { connectDatabase, isDatabaseReady } from './database/index.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFoundHandler } from './middleware/errorHandler.js';
import requestIdMiddleware from './middleware/requestId.js';
import authRoutes from './modules/auth/routes.js';
import dealerRoutes from './modules/dealer/routes.js';
import userRoutes from './modules/user/routes.js';
import productRoutes from './modules/product/routes.js';
import accessoryRoutes from './modules/accessory/routes.js';
import colorRoutes from './modules/color/routes.js';
import financeRoutes from './modules/finance/routes.js';
import transportRoutes from './modules/transport/routes.js';
import invoiceRoutes from './modules/invoice/routes.js';
import masterRoutes from './modules/master/routes.js';
import aiRoutes from './modules/ai/routes.js';
import settingsRoutes from './modules/settings/routes.js';

// ======================================================
// EXPRESS APP
// ======================================================

const app = express();

// ======================================================
// SECURITY MIDDLEWARE
// ======================================================

// Helmet - Security headers
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  crossOriginEmbedderPolicy: false,
}));

// CORS - Cross Origin Resource Sharing
app.use(cors({
  origin: config.cors.origins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
  exposedHeaders: ['X-Request-ID', 'X-RateLimit-Remaining'],
  maxAge: 86400,
}));

// Rate Limiting - General
app.use(rateLimit({
  windowMs: config.rateLimits.general.windowMs,
  max: config.rateLimits.general.max,
  message: {
    success: false,
    message: 'Too many requests. Please try again later.',
    errorCode: 'SYS_004',
  },
  standardHeaders: true,
  legacyHeaders: false,
}));

// File Upload - Multer for handling multipart/form-data
// MUST come before express.json() to prevent JSON parser from consuming multipart data
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB
  },
});

// Apply multer middleware directly
app.use(upload.any());

// Body Parsing (after multer)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Compression
app.use(compression());

// Security Middleware - Skip for multipart/form-data to prevent stream interference
app.use((req, res, next) => {
  // Skip security middleware if files are being uploaded
  const contentType = req.get('content-type') || '';
  if (contentType.includes('multipart/form-data')) {
    return next();
  }
  
  mongoSanitize()(req, res, () => {
    xss()(req, res, () => {
      hpp()(req, res, next);
    });
  });
});

app.use(requestIdMiddleware);

// ======================================================
// LOGGING
// ======================================================

// Morgan - HTTP request logger
if (config.env === 'production') {
  app.use(morgan('combined', {
    stream: {
      write: (message) => logger.info(message.trim()),
    },
  }));
} else {
  app.use(morgan('dev'));
}

// Debug logging for file uploads
app.use((req, res, next) => {
  if (req.method === 'POST') {
    logger.info(`[DEBUG] ${req.method} ${req.path}`, {
      'Content-Type': req.get('content-type'),
      'Content-Length': req.get('content-length'),
    });
  }
  next();
});

// ======================================================
// HEALTH CHECK
// ======================================================

const buildHealthPayload = (status = 'UP') => ({
  status,
  timestamp: new Date().toISOString(),
  environment: config.env,
  version: config.version,
  uptime: process.uptime().toFixed(2),
  service: 'tractor-invoice-api',
  dependencies: {
    mongodb: isDatabaseReady() ? 'UP' : 'DOWN',
  },
});

app.get('/health', (req, res) => {
  const isReady = isDatabaseReady();
  res.status(isReady ? 200 : 503).json(buildHealthPayload(isReady ? 'UP' : 'DEGRADED'));
});

app.get('/health/live', (req, res) => {
  res.status(200).json(buildHealthPayload('UP'));
});

app.get('/health/ready', (req, res) => {
  const isReady = isDatabaseReady();
  res.status(isReady ? 200 : 503).json(buildHealthPayload(isReady ? 'UP' : 'DEGRADED'));
});

app.get('/api/health', (req, res) => {
  const isReady = isDatabaseReady();
  res.status(isReady ? 200 : 503).json({
    success: isReady,
    message: isReady ? 'Server is running' : 'Server is running but database is unavailable',
    ...buildHealthPayload(isReady ? 'UP' : 'DEGRADED'),
  });
});

// ======================================================
// FILE UPLOAD NORMALIZATION
// ======================================================

// Normalize multer files format to match controller expectations
// Converts req.files array format from .any() to object format with .data property
app.use((req, _res, next) => {
  if (req.files && Array.isArray(req.files)) {
    const normalizedFiles = {};
    req.files.forEach((file) => {
      normalizedFiles[file.fieldname] = {
        ...file,
        data: file.buffer, // Alias buffer as data for controller compatibility
      };
    });
    req.files = normalizedFiles;
  }
  next();
});

// ======================================================
// API ROUTES
// ======================================================

// Support both legacy /api and versioned /api/v1 prefixes for compatibility
const API_PREFIXES = ['/api', '/api/v1'];

const mountApiRoutes = (prefix) => {
  app.use(`${prefix}/auth`, authRoutes);
  app.use(`${prefix}/dealers`, dealerRoutes);
  app.use(`${prefix}/users`, userRoutes);
  app.use(`${prefix}/products`, productRoutes);
  app.use(`${prefix}/accessories`, accessoryRoutes);
  app.use(`${prefix}/colors`, colorRoutes);
  app.use(`${prefix}/finance`, financeRoutes);
  app.use(`${prefix}/transport`, transportRoutes);
  app.use(`${prefix}/invoices`, invoiceRoutes);
  app.use(`${prefix}/masters`, masterRoutes);
  app.use(`${prefix}/ai`, aiRoutes);
  app.use(`${prefix}/settings`, settingsRoutes);
};

API_PREFIXES.forEach(mountApiRoutes);

// ======================================================
// API DOCUMENTATION (Swagger)
// ======================================================

if (config.env !== 'production') {
  // TODO: Add Swagger documentation
  // app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
}

// ======================================================
// ERROR HANDLING
// ======================================================

// 404 - Not Found
app.use(notFoundHandler);

// Global Error Handler
app.use(errorHandler);

// ======================================================
// EXPORT
// ======================================================

export default app;