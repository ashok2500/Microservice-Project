/**
 * Formats a number into Indian Rupee (INR) currency string: e.g. ₹29,990 or ₹1,49,900
 * @param {number|string} amount
 * @returns {string}
 */
export const formatINR = (amount) => {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
};

export const formatINROrZero = (amount) => {
  if (!amount && amount !== 0) return '₹0';
  return formatINR(amount);
};
