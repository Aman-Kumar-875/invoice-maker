/**
 * Convert a number to Indian Rupees words.
 * Example: 1250 -> "One Thousand Two Hundred Fifty Rupees Only"
 */

const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

const convertBelow1000 = (n) => {
  if (n === 0) return '';
  let result = '';
  if (n >= 100) {
    result += ones[Math.floor(n / 100)] + ' Hundred ';
    n %= 100;
  }
  if (n >= 20) {
    result += tens[Math.floor(n / 10)] + ' ';
    n %= 10;
  }
  if (n > 0) {
    result += ones[n] + ' ';
  }
  return result.trim();
};

export const numberToWords = (num) => {
  if (num === 0) return 'Zero Rupees Only';
  if (typeof num !== 'number' || isNaN(num)) return '';

  const integerPart = Math.floor(num);
  const decimalPart = Math.round((num - integerPart) * 100);

  if (integerPart > 999999999) return 'Number too large';

  let result = '';

  const crores = Math.floor(integerPart / 10000000);
  const lakhs = Math.floor((integerPart % 10000000) / 100000);
  const thousands = Math.floor((integerPart % 100000) / 1000);
  const hundreds = integerPart % 1000;

  if (crores > 0) {
    result += convertBelow1000(crores) + ' Crore ';
  }
  if (lakhs > 0) {
    result += convertBelow1000(lakhs) + ' Lakh ';
  }
  if (thousands > 0) {
    result += convertBelow1000(thousands) + ' Thousand ';
  }
  if (hundreds > 0) {
    result += convertBelow1000(hundreds);
  }

  result = result.trim() + ' Rupees';

  if (decimalPart > 0) {
    result += ' and ' + convertBelow1000(decimalPart) + ' Paise';
  }

  result += ' Only';

  return result;
};