import {validationResult} from 'express-validator';
import {httpError} from '../utils/http-error.js';

/**
 * Produces a consistent JSON 404 response for unmatched API routes.
 *
 * @param {Request} req - Unmatched request.
 * @param {Response} res - API response.
 * @param {NextFunction} next - Express continuation callback.
 * @returns {void}
 */
const notFoundHandler = (req, res, next) => {
  next(httpError(404, `Not Found - ${req.originalUrl}`));
};

/**
 * Custom default middleware for handling errors
 */
/**
 * Serializes application and validation errors as the standard API error shape.
 *
 * @param {Error} err - Error passed through Express middleware.
 * @param {Request} req - Request that caused the error.
 * @param {Response} res - API response.
 * @param {NextFunction} _next - Express continuation callback.
 * @returns {void}
 */
const errorHandler = (err, req, res, _next) => {
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({
    error: {
      message: status >= 500 && !err.status ? 'Internal server error' : err.message,
      status,
    },
  });
};

/**
 * Collects express-validator errors and forwards them as one 400 error
 */
/**
 * Forwards express-validator errors to the shared error handler.
 *
 * @param {Request} req - Request containing validation results.
 * @param {Response} res - API response.
 * @param {NextFunction} next - Express continuation callback.
 * @returns {void}
 */
const validationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const messages = errors
      .array()
      .map((error) => `${error.path}: ${error.msg}`)
      .join(', ');
    return next(httpError(400, messages));
  }
  next();
};

export {notFoundHandler, errorHandler, validationErrors};
