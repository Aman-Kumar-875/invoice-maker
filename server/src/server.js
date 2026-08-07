/**
 * Server Entry Point
 *
 * Starts the Express server and connects to MongoDB.
 * Handles graceful shutdown.
 */

import app from './app.js';
import { connectDatabase } from './database/index.js';
import config from './config/index.js';
import { logger } from './logger/index.js';

// ======================================================
// SERVER INITIALIZATION
// ======================================================

const startServer = async () => {
  try {
    // Connect to MongoDB in the background but do not block startup
    try {
      await connectDatabase();
      logger.info('Database connected successfully');
    } catch (error) {
      logger.warn('Database unavailable at startup; continuing in degraded mode', {
        error: error.message,
      });
    }

    // Start server
    const server = app.listen(config.port, () => {
      logger.info(`Server running on port ${config.port}`, {
        environment: config.env,
        version: config.version,
        apiPrefix: '/api/v1',
      });
    });

    // Graceful shutdown
    const gracefulShutdown = async (signal) => {
      logger.info(`${signal} received, closing server gracefully...`);

      server.close(async () => {
        logger.info('HTTP server closed');

        try {
          // Close database connection
          const mongoose = (await import('mongoose')).default;
          await mongoose.connection.close();
          logger.info('Database connection closed');

          process.exit(0);
        } catch (error) {
          logger.error('Error during shutdown', { error: error.message });
          process.exit(1);
        }
      });

      // Force shutdown after 10 seconds
      setTimeout(() => {
        logger.error('Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    // Handle shutdown signals
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (error) => {
      logger.error('Unhandled Promise Rejection', {
        error: error.message,
        stack: error.stack,
      });
    });

    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      logger.error('Uncaught Exception', {
        error: error.message,
        stack: error.stack,
      });
      process.exit(1);
    });

  } catch (error) {
    logger.error('Failed to start server', {
      error: error.message,
      stack: error.stack,
    });
    process.exit(1);
  }
};

// Start the server
startServer();