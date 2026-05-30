const { body } = require('express-validator');
const { User } = require('../models');

const registerValidator = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('email must be a valid email address')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 8 })
    .withMessage('password must be at least 8 characters'),
  body('name').trim().notEmpty().withMessage('name is required'),
  body('organizationName')
    .trim()
    .notEmpty()
    .withMessage('organizationName is required'),
  body('role')
    .optional()
    .isIn(User.ROLES)
    .withMessage(`role must be one of: ${User.ROLES.join(', ')}`),
];

const loginValidator = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('email must be a valid email address')
    .normalizeEmail(),
  body('password').notEmpty().withMessage('password is required'),
];

const refreshValidator = [
  body('refreshToken').notEmpty().withMessage('refreshToken is required'),
];

const logoutValidator = [
  body('refreshToken')
    .optional()
    .notEmpty()
    .withMessage('refreshToken cannot be empty when provided'),
];

module.exports = {
  registerValidator,
  loginValidator,
  refreshValidator,
  logoutValidator,
};
