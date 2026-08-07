import path from 'path';
import fs from 'fs';

export class PdfService {
  async generateInvoicePdf(invoice) {
    const outputPath = path.join(process.cwd(), 'temp', `${invoice._id || 'invoice'}.pdf`);
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, 'mock-pdf-content');
    return outputPath;
  }
}

export default PdfService;
