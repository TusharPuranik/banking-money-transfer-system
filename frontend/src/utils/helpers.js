/**
 * Format amount with currency symbol
 */
export const formatCurrency = (amount, currency = "INR") => {
  const symbols = {
    INR: "₹",
    USD: "$",
    EUR: "€",
    GBP: "£"
  };

  return `${symbols[currency] || currency} ${amount.toLocaleString()}`;
};

/**
 * Format date to readable string
 */
export const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
};

/**
 * Get status badge class
 */
export const getStatusClass = (status) => {
  const classes = {
    SUCCESS: "status-success",
    FAILED: "status-failed",
    PENDING: "status-pending"
  };

  return classes[status] || "status-default";
};

/**
 * Validate positive integer
 */
export const validatePositiveInteger = (value) => {
  const num = parseInt(value, 10);
  return Number.isInteger(num) && num > 0;
};
