/**
 * System Service
 *
 * Core business logic for system health and metrics.
 * Monitors system status and performance.
 *
 * @module services/system
 */

import os from 'os';
import mongoose from 'mongoose';
import logger from '../../logger/index.js';

const packageJson = JSON.parse(
  require('fs').readFileSync(new URL('../../../../package.json', import.meta.url))
);

// ======================================================
// HEALTH CHECK
// ======================================================

/**
 * Get system health status
 * @returns {Object} Health status
 */
export const getHealth = async () => {
  const startTime = process.uptime();
  const memUsage = process.memoryUsage();

  try {
    // Check database connection
    const mongoConnected =
      mongoose.connection.readyState === 1 ||
      mongoose.connection.readyState === 2;

    // Get API info
    const health = {
      status: 'UP',
      timestamp: new Date().toISOString(),
      api: {
        name: packageJson.name,
        version: packageJson.version,
        uptime: Math.floor(startTime),
        environment: process.env.NODE_ENV || 'development',
      },
      database: {
        status: mongoConnected ? 'CONNECTED' : 'DISCONNECTED',
        name: mongoose.connection.name || 'N/A',
      },
      memory: {
        heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024), // MB
        heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024), // MB
        rss: Math.round(memUsage.rss / 1024 / 1024), // MB
        percentage: ((memUsage.heapUsed / memUsage.heapTotal) * 100).toFixed(2),
      },
      system: {
        platform: process.platform,
        nodeVersion: process.version,
        uptime: Math.floor(os.uptime()),
      },
    };

    logger.info('Health check performed', {
      status: health.status,
      mongoConnected,
    });

    return health;
  } catch (error) {
    logger.error('Health check failed', {
      error: error.message,
    });

    return {
      status: 'DOWN',
      error: error.message,
      timestamp: new Date().toISOString(),
    };
  }
};

// ======================================================
// SYSTEM METRICS
// ======================================================

/**
 * Get detailed system metrics (Admin only)
 * @returns {Object} System metrics
 */
export const getMetrics = async () => {
  const memUsage = process.memoryUsage();
  const cpuUsage = process.cpuUsage();

  try {
    // Get database stats
    const db = mongoose.connection.db;
    let dbConnections = 0;
    let collectionCount = 0;

    if (db) {
      try {
        const stats = await db.stats();
        collectionCount = stats.collections || 0;
      } catch (e) {
        // Silent fail
      }
    }

    const metrics = {
      timestamp: new Date().toISOString(),
      cpu: {
        user: Math.round(cpuUsage.user / 1000), // ms
        system: Math.round(cpuUsage.system / 1000), // ms
        loadAverage: os.loadavg(),
      },
      memory: {
        heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024),
        heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024),
        external: Math.round(memUsage.external / 1024 / 1024),
        rss: Math.round(memUsage.rss / 1024 / 1024),
        percentage: ((memUsage.heapUsed / memUsage.heapTotal) * 100).toFixed(2),
      },
      database: {
        connected: mongoose.connection.readyState === 1,
        collections: collectionCount,
        name: mongoose.connection.name || 'N/A',
      },
      process: {
        pid: process.pid,
        uptime: Math.floor(process.uptime()),
        version: process.version,
      },
      system: {
        cpuCount: os.cpus().length,
        totalMemory: Math.round(os.totalmem() / 1024 / 1024),
        freeMemory: Math.round(os.freemem() / 1024 / 1024),
        platform: os.platform(),
      },
    };

    logger.info('Metrics retrieved', {
      memPercentage: metrics.memory.percentage,
      dbConnected: metrics.database.connected,
    });

    return metrics;
  } catch (error) {
    logger.error('Failed to get metrics', {
      error: error.message,
    });
    throw error;
  }
};

// ======================================================
// VERSION INFO
// ======================================================

/**
 * Get application version information
 * @returns {Object} Version info
 */
export const getVersion = () => {
  try {
    const versionInfo = {
      application: packageJson.name,
      version: packageJson.version,
      buildNumber: process.env.BUILD_NUMBER || 'unknown',
      releaseDate: process.env.RELEASE_DATE || new Date().toISOString().split('T')[0],
      description: packageJson.description,
      author: packageJson.author,
      license: packageJson.license,
      nodeVersion: process.version,
      environment: process.env.NODE_ENV || 'development',
    };

    logger.info('Version info retrieved', {
      version: versionInfo.version,
    });

    return versionInfo;
  } catch (error) {
    logger.error('Failed to get version info', {
      error: error.message,
    });
    throw error;
  }
};

export default {
  getHealth,
  getMetrics,
  getVersion,
};
