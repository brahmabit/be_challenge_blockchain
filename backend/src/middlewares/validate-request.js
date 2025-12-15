const { ZodError } = require('zod');
const { ApiError } = require('../utils/api-error');

/**
 * Validation middleware factory
 * Creates middleware to validate requests using Zod schemas
 * 
 * @param {Object} schema - Zod schema to validate against
 * @param {string} source - Source of data to validate ('body', 'query', 'params')
 * @returns {Function} Express middleware function
 */
const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    try {
      // Get the data to validate based on source
      const dataToValidate = req[source];
      
      // Parse and validate the data
      const validatedData = schema.parse(dataToValidate);
      
      // Replace the original data with validated (and possibly transformed) data
      req[source] = validatedData;
      
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        // Format Zod errors into a more readable format
        const formattedErrors = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message
        }));
        
        // Create a detailed error message
        const errorMessage = formattedErrors
          .map(e => `${e.field}: ${e.message}`)
          .join(', ');
        
        // Throw ApiError with 400 status
        throw new ApiError(400, `Validation failed: ${errorMessage}`);
      }
      
      // If it's not a Zod error, pass it to the error handler
      next(error);
    }
  };
};

/**
 * Middleware to validate request body
 * @param {Object} schema - Zod schema
 */
const validateBody = (schema) => validate(schema, 'body');

/**
 * Middleware to validate query parameters
 * @param {Object} schema - Zod schema
 */
const validateQuery = (schema) => validate(schema, 'query');

/**
 * Middleware to validate URL parameters
 * @param {Object} schema - Zod schema
 */
const validateParams = (schema) => validate(schema, 'params');

module.exports = {
  validate,
  validateBody,
  validateQuery,
  validateParams
};
