/**
 * Validate MongoDB ObjectId format
 */
export const validateObjectId = (paramName = "id") => {
  return (req, res, next) => {
    const id = req.params[paramName];
    const objectIdPattern = /^[0-9a-fA-F]{24}$/;

    if (!objectIdPattern.test(id)) {
      return res.status(400).json({
        success: false,
        message: `Invalid ${paramName} format`
      });
    }

    next();
  };
};

/**
 * Generic validation middleware based on schema
 * Schema format: { fieldName: { type, required, min, max, pattern, errorMessage } }
 */
export const validateRequest = (schema) => {
  return (req, res, next) => {
    const errors = [];

    for (const [field, rules] of Object.entries(schema)) {
      // Support nested fields like "address.street"
      const fieldValue = field.split(".").reduce((obj, key) => obj?.[key], req.body);

      // Check if required
      if (rules.required && (fieldValue === undefined || fieldValue === null || fieldValue === "")) {
        errors.push(rules.errorMessage || `${field} is required`);
        continue;
      }

      // Skip further validation if field is not required and not provided
      if (!rules.required && (fieldValue === undefined || fieldValue === null || fieldValue === "")) {
        continue;
      }

      // Type validation
      if (rules.type) {
        const actualType = typeof fieldValue;
        if (actualType !== rules.type) {
          errors.push(rules.errorMessage || `${field} must be of type ${rules.type}`);
          continue;
        }
      }

      // String validations
      if (rules.type === "string") {
        if (rules.minLength && fieldValue.length < rules.minLength) {
          errors.push(rules.errorMessage || `${field} must be at least ${rules.minLength} characters`);
        }
        if (rules.maxLength && fieldValue.length > rules.maxLength) {
          errors.push(rules.errorMessage || `${field} must be at most ${rules.maxLength} characters`);
        }
        if (rules.pattern && !rules.pattern.test(fieldValue)) {
          errors.push(rules.errorMessage || `${field} format is invalid`);
        }
      }

      // Number validations
      if (rules.type === "number") {
        if (rules.min !== undefined && fieldValue < rules.min) {
          errors.push(rules.errorMessage || `${field} must be at least ${rules.min}`);
        }
        if (rules.max !== undefined && fieldValue > rules.max) {
          errors.push(rules.errorMessage || `${field} must be at most ${rules.max}`);
        }
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors
      });
    }

    next();
  };
};

/**
 * Sanitize string inputs to prevent injection attacks
 */
export const sanitizeInput = (req, res, next) => {
  const sanitize = (obj) => {
    for (let key in obj) {
      if (typeof obj[key] === "string") {
        // Remove potential NoSQL injection patterns
        obj[key] = obj[key].replace(/[{}$]/g, "");
      } else if (typeof obj[key] === "object" && obj[key] !== null) {
        sanitize(obj[key]);
      }
    }
  };

  if (req.body) sanitize(req.body);
  if (req.query) sanitize(req.query);
  if (req.params) sanitize(req.params);

  next();
};

/**
 * Validate account creation input
 */
export const validateAccountCreation = (req, res, next) => {
  const { name, initialBalance } = req.body;

  if (!name || typeof name !== "string" || name.trim().length < 2) {
    return res.status(400).json({
      success: false,
      message: "Account name must be at least 2 characters"
    });
  }

  if (
    initialBalance === undefined ||
    !Number.isInteger(initialBalance) ||
    initialBalance < 0
  ) {
    return res.status(400).json({
      success: false,
      message: "Initial balance must be a non-negative integer"
    });
  }

  next();
};

/**
 * Validate transfer request
 */
export const validateTransfer = (req, res, next) => {
  const { fromAccountId, toAccountId, amount } = req.body;

  if (!fromAccountId || !toAccountId) {
    return res.status(400).json({
      success: false,
      message: "Both sender and receiver account IDs are required"
    });
  }

  if (fromAccountId === toAccountId) {
    return res.status(400).json({
      success: false,
      message: "Cannot transfer to the same account"
    });
  }

  if (!amount || !Number.isInteger(amount) || amount <= 0) {
    return res.status(400).json({
      success: false,
      message: "Amount must be a positive integer"
    });
  }

  next();
};
