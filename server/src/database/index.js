import mongoose from 'mongoose';
import config from '../config/index.js';
import logger from '../logger/index.js';

class Database {
  constructor() {
    this.isConnected = false;
  }

  async connect() {
    try {
      mongoose.set('strictQuery', true);

      mongoose.connection.on('connected', () => {
        this.isConnected = true;
        logger.info('MongoDB connection established');
      });

      mongoose.connection.on('error', (err) => {
        this.isConnected = false;
        logger.error('MongoDB connection error', { error: err.message });
      });

      mongoose.connection.on('disconnected', () => {
        this.isConnected = false;
        logger.warn('MongoDB disconnected');
      });

      await mongoose.connect(config.mongodb.uri, config.mongodb.options);
      return true;
    } catch (error) {
      logger.error('Failed to connect to MongoDB', { error: error.message });
      throw error;
    }
  }

  async disconnect() {
    try {
      await mongoose.disconnect();
      this.isConnected = false;
      logger.info('MongoDB disconnected gracefully');
    } catch (error) {
      logger.error('Error disconnecting MongoDB', { error: error.message });
    }
  }

  getConnection() {
    return mongoose.connection;
  }

  isReady() {
    return this.isConnected && mongoose.connection.readyState === 1;
  }
}

const database = new Database();

export const connectDatabase = () => database.connect();
export const disconnectDatabase = () => database.disconnect();
export const getDatabaseConnection = () => database.getConnection();
export const isDatabaseReady = () => database.isReady();

export default database;