const { validationResult } = require('express-validator');
const ApiError = require('../utils/apiError');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const first = errors.array({ onlyFirstError: true })[0];
    const message =
      first.msg || `${first.path} is invalid`;
    return next(new ApiError(400, 'VALIDATION_ERROR', message));
  }
  next();
};

module.exports = validate;
