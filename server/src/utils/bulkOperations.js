/**
 * Bulk Operations Utility
 *
 * Provides consistent bulk import/export functionality.
 * Supports partial success with detailed error reporting.
 */

import { AppError } from './AppError.js';
import logger from '../logger/index.js';

// ======================================================
// BULK IMPORT HELPER
// ======================================================

/**
 * Process bulk import with partial success support
 */
export const processBulkImport = async ({
  records,
  processor,
  options = {}
}) => {
  const {
    maxErrors = 100,
    stopOnError = false,
    validateOnly = false,
  } = options;

  const results = {
    total: records.length,
    successful: 0,
    failed: 0,
    errors: [],
  };

  for (let i = 0; i < records.length; i++) {
    const record = records[i];
    const rowNumber = i + 1;

    try {
      // Validate record
      if (processor.validate) {
        await processor.validate(record, rowNumber);
      }

      // If validate only, skip processing
      if (!validateOnly) {
        // Process record
        await processor.process(record, rowNumber);
      }

      results.successful++;
    } catch (error) {
      results.failed++;
      results.errors.push({
        row: rowNumber,
        record: record,
        error: error.message,
        errorCode: error.errorCode || 'UNKNOWN_ERROR',
      });

      // Stop if too many errors
      if (results.errors.length >= maxErrors) {
        logger.warn('Bulk import stopped: max errors reached', {
          total: results.total,
          successful: results.successful,
          failed: results.failed,
        });
        break;
      }

      // Stop on error if configured
      if (stopOnError) {
        break;
      }
    }
  }

  return results;
};

/**
 * Bulk import processor interface
 */
export const createBulkProcessor = (model, options = {}) => {
  return {
    /**
     * Validate a single record
     */
    validate: async (record, rowNumber) => {
      // Custom validation logic
      if (options.validate) {
        await options.validate(record, rowNumber);
      }
    },

    /**
     * Process a single record
     */
    process: async (record, rowNumber) => {
      try {
        // Create or update record
        if (options.update) {
          await model.findByIdAndUpdate(record._id, record, { new: true });
        } else {
          await model.create(record);
        }
      } catch (error) {
        // Handle duplicate key errors
        if (error.code === 11000) {
          const field = Object.keys(error.keyPattern || {})[0];
          throw new AppError(
            `Duplicate ${field}`,
            409,
            'DUPLICATE_ENTRY'
          );
        }
        throw error;
      }
    },
  };
};

// ======================================================
// BULK EXPORT HELPER
// ======================================================

/**
 * Export data to CSV format
 */
export const exportToCSV = (data, columns, options = {}) => {
  const {
    delimiter = ',',
    includeHeaders = true,
    fileName = 'export.csv',
  } = options;

  // Build CSV content
  const lines = [];

  // Add headers
  if (includeHeaders) {
    const headers = columns.map(col => col.label).join(delimiter);
    lines.push(headers);
  }

  // Add data rows
  for (const row of data) {
    const values = columns.map(col => {
      const value = col.accessor ? col.accessor(row) : row[col.key];
      
      // Escape values containing delimiter, quotes, or newlines
      if (value === null || value === undefined) {
        return '';
      }
      
      const stringValue = String(value);
      if (stringValue.includes(delimiter) || stringValue.includes('"') || stringValue.includes('\n')) {
        return `"${stringValue.replace(/"/g, '""')}"`;
      }
      
      return stringValue;
    }).join(delimiter);
    
    lines.push(values);
  }

  return {
    fileName,
    content: lines.join('\n'),
    mimeType: 'text/csv',
  };
};

/**
 * Export data to JSON format
 */
export const exportToJSON = (data, options = {}) => {
  const {
    fileName = 'export.json',
    pretty = true,
  } = options;

  const content = pretty 
    ? JSON.stringify(data, null, 2) 
    : JSON.stringify(data);

  return {
    fileName,
    content,
    mimeType: 'application/json',
  };
};

// ======================================================
// BULK UPDATE HELPER
// ======================================================

/**
 * Bulk update records
 */
export const bulkUpdate = async (model, updates, options = {}) => {
  const {
    ordered = false, // false = continue on error
    upsert = false,
  } = options;

  const bulkOps = updates.map(update => ({
    updateOne: {
      filter: { _id: update._id },
      update: { $set: update.data },
      upsert,
    },
  }));

  try {
    const result = await model.bulkWrite(bulkOps, { ordered });
    
    return {
      success: true,
      matched: result.matchedCount,
      modified: result.modifiedCount,
      upserted: result.upsertedCount,
    };
  } catch (error) {
    logger.error('Bulk update failed', { error: error.message });
    throw new AppError('Bulk update failed', 500, 'BULK_UPDATE_FAILED');
  }
};

// ======================================================
// BULK DELETE HELPER
// ======================================================

/**
 * Bulk delete records (soft delete)
 */
export const bulkDelete = async (model, ids, deletedBy, options = {}) => {
  const {
    permanent = false, // false = soft delete
  } = options;

  try {
    if (permanent) {
      // Hard delete
      const result = await model.deleteMany({ _id: { $in: ids } });
      return {
        success: true,
        deleted: result.deletedCount,
      };
    } else {
      // Soft delete
      const result = await model.updateMany(
        { _id: { $in: ids } },
        {
          isDeleted: true,
          deletedAt: new Date(),
          deletedBy,
        }
      );
      
      return {
        success: true,
        deleted: result.modifiedCount,
      };
    }
  } catch (error) {
    logger.error('Bulk delete failed', { error: error.message });
    throw new AppError('Bulk delete failed', 500, 'BULK_DELETE_FAILED');
  }
};

// ======================================================
// VALIDATION HELPERS
// ======================================================

/**
 * Validate bulk import file
 */
export const validateBulkFile = (file, options = {}) => {
  const {
    allowedTypes = ['text/csv', 'application/json'],
    maxSize = 10 * 1024 * 1024, // 10MB
    maxRecords = 10000,
  } = options;

  // Check file type
  if (!allowedTypes.includes(file.mimetype)) {
    throw new AppError('Invalid file type', 400, 'INVALID_FILE_TYPE');
  }

  // Check file size
  if (file.size > maxSize) {
    throw new AppError('File size exceeds limit', 400, 'FILE_TOO_LARGE');
  }

  // Check record count (for CSV)
  if (file.mimetype === 'text/csv') {
    const content = file.buffer.toString('utf-8');
    const lines = content.split('\n').filter(line => line.trim());
    const recordCount = lines.length - 1; // Subtract header

    if (recordCount > maxRecords) {
      throw new AppError(
        `Maximum ${maxRecords} records allowed`,
        400,
        'TOO_MANY_RECORDS'
      );
    }
  }

  return true;
};

/**
 * Parse CSV file
 */
export const parseCSV = (file, options = {}) => {
  const {
    delimiter = ',',
    hasHeader = true,
    columns = [],
  } = options;

  const content = file.buffer.toString('utf-8');
  const lines = content.split('\n').filter(line => line.trim());
  
  const records = [];
  const startIndex = hasHeader ? 1 : 0;

  for (let i = startIndex; i < lines.length; i++) {
    const line = lines[i];
    const values = line.split(delimiter).map(v => v.trim().replace(/^"|"$/g, ''));

    if (columns.length > 0) {
      // Map to column names
      const record = {};
      columns.forEach((col, index) => {
        record[col] = values[index] || null;
      });
      records.push(record);
    } else {
      // Use array
      records.push(values);
    }
  }

  return records;
};

// ======================================================
// EXPORT
// ======================================================

export default {
  processBulkImport,
  createBulkProcessor,
  exportToCSV,
  exportToJSON,
  bulkUpdate,
  bulkDelete,
  validateBulkFile,
  parseCSV,
};