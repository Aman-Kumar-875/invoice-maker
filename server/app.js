import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import config from './config/index.js';
import errorHandler from './middleware/errorHandler.js';

// Import route modules
import authRoutes from './modules/auth/auth.routes.js';
import dealerRoutes from './modules/dealer/dealer.routes.js';
import masterRoutes from './modules/master/master.routes.js';
import aiRoutes from './modules/ai/ai.routes.js';
import invoiceRoutes from './modules/invoice/invoice.routes.js';

const app = express();

// ======================================================
// Security & Utility Middleware
// ======================================================

app.use(helmet());
app.use(cors({ origin: config.cors.origin }));
app.use(compression());
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ======================================================
// API Routes
// ======================================================

app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    message: 'Tractor Invoice AI API is running',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/dealers', dealerRoutes);
app.use('/api/masters', masterRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/invoices', invoiceRoutes);

// ======================================================
// 404 Handler
// ======================================================

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// ======================================================
// Error Handler
// ======================================================

app.use(errorHandler);

// ======================================================
// Database Connection & Server Start
// ======================================================

let server;

export const startServer = async () => {
  try {
    await mongoose.connect(config.mongodb.uri);
    console.log('MongoDB connected successfully');

    server = app.listen(config.port, () => {
      console.log(`Server running on http://localhost:${config.port}`);
      console.log(`Environment: ${config.env}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

export const stopServer = async () => {
  if (server) {
    server.close();
  }
  await mongoose.disconnect();
};

export default app;