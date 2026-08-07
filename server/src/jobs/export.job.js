import { ExportService } from '../services/export/export.service.js';

export const runExportJob = async (type, filters = {}) => {
  const exportService = new ExportService();
  return exportService.createExportJob(type, filters);
};
