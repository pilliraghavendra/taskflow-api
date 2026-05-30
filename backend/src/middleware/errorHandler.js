const logger = require('../utils/logger');
const ApiError = require('../utils/apiError');

const notFoundHandler = (req, res, next) => {
  next(new ApiError(404, 'NOT_FOUND', `Route ${req.method} ${req.originalUrl} not found`));
};

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err.name === 'SequelizeUniqueConstraintError') {
    err = new ApiError(409, 'CONFLICT', 'Resource already exists');
  }

  const status = err.status || 500;
  const code = err.code || 'INTERNAL_ERROR';
  const message =
    status === 500 && process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message || 'Internal server error';

  if (status >= 500) {
    logger.error('Unhandled error', {
      code,
      message: err.message,
      stack: err.stack,
      path: req.originalUrl,
    });
  }

  const body = { status, code, message };
  if (err.details) {
    body.details = err.details;
  }

  res.status(status).json(body);
};

module.exports = {
  notFoundHandler,
  errorHandler,
};
