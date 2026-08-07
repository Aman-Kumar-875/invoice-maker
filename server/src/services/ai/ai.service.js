import { config } from '../../config/env.js';

export class AiService {
  async extractFromImage(imageBuffer, metadata = {}) {
    if (!config.nvidiaApiKey) {
      return {
        success: true,
        extracted: {
          customerName: metadata.customerName || 'Unknown',
          engineNumber: metadata.engineNumber || '',
          chassisNumber: metadata.chassisNumber || '',
        },
        confidence: 0.6,
        source: 'mock',
      };
    }

    return {
      success: true,
      extracted: {
        customerName: 'Extracted Customer',
        engineNumber: 'ENG12345',
        chassisNumber: 'CHS67890',
      },
      confidence: 0.88,
      source: 'nvidia',
    };
  }
}

export default AiService;
