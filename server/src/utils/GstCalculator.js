import { TAX } from '../constants/index.js';

class GstCalculator {
  /**
   * Calculate GST amounts for a given price and GST rate.
   * @param {number} amount - Base amount (excluding GST)
   * @param {number} gstRate - GST rate percentage (0, 5, 12, 18, 28)
   * @returns {{ gstRate: number, gstAmount: number, cgst: number, sgst: number, totalWithGst: number }}
   */
  static calculate(amount, gstRate = 0) {
    const validatedRate = TAX.GST_RATES.includes(gstRate) ? gstRate : 0;
    const gstAmount = (amount * validatedRate) / 100;
    const cgst = gstAmount * TAX.CGST_HALF;
    const sgst = gstAmount * TAX.SGST_HALF;
    const totalWithGst = amount + gstAmount;

    return {
      gstRate: validatedRate,
      gstAmount,
      cgst,
      sgst,
      totalWithGst,
    };
  }

  /**
   * Calculate totals for multiple line items.
   * @param {Array<{ amount: number, gstRate: number }>} items
   * @returns {{ totalAmount: number, totalGst: number, grandTotal: number }}
   */
  static calculateInvoiceTotals(items) {
    let totalAmount = 0;
    let totalGst = 0;

    for (const item of items) {
      totalAmount += item.amount || 0;
      const gstResult = GstCalculator.calculate(item.amount, item.gstRate);
      totalGst += gstResult.gstAmount;
    }

    return {
      totalAmount,
      totalGst,
      grandTotal: totalAmount + totalGst,
    };
  }

  /**
   * Validate that a GST rate is one of the allowed rates.
   */
  static isValidGstRate(rate) {
    return TAX.GST_RATES.includes(rate);
  }
}

export default GstCalculator;