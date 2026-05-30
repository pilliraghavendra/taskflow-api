const { body, param } = require('express-validator');
const { User } = require('../models');

const userIdValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
];

const createUserValidator = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('email must be a valid email address')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 8 })
    .withMessage('password must be at least 8 characters'),
  body('name').trim().notEmpty().withMessage('name is required'),
  body('role')
    .isIn(User.ROLES)
    .withMessage(`role must be one of: ${User.ROLES.join(', ')}`),
];

const updateUserValidator = [
  ...userIdValidator,
  body('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('email must be a valid email address')
    .normalizeEmail(),
  body('password')
    .optional()
    .isLength({ min: 8 })
    .withMessage('password must be at least 8 characters'),
  body('name').optional().trim().notEmpty().withMessage('name cannot be empty'),
  body('role')
    .optional()
    .isIn(User.ROLES)
    .withMessage(`role must be one of: ${User.ROLES.join(', ')}`),
];

module.exports = {
  userIdValidator,
  createUserValidator,
  updateUserValidator,
};
