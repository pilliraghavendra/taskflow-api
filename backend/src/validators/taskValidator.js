const { body, param, query } = require('express-validator');
const { Task } = require('../models');

const listTasksValidator = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('limit must be between 1 and 100'),
  query('status')
    .optional()
    .isIn(Task.STATUSES)
    .withMessage(`status must be one of: ${Task.STATUSES.join(', ')}`),
  query('priority')
    .optional()
    .isIn(Task.PRIORITIES)
    .withMessage(`priority must be one of: ${Task.PRIORITIES.join(', ')}`),
  query('assignee_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('assignee_id must be a positive integer'),
  query('assigneeId')
    .optional()
    .isInt({ min: 1 })
    .withMessage('assigneeId must be a positive integer'),
];

const taskIdValidator = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
];

const createTaskValidator = [
  body('title').trim().notEmpty().withMessage('title is required'),
  body('description').optional().isString(),
  body('priority')
    .optional()
    .isIn(Task.PRIORITIES)
    .withMessage(`priority must be one of: ${Task.PRIORITIES.join(', ')}`),
  body('assigneeId')
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage('assigneeId must be a positive integer'),
  body('dueDate')
    .optional({ nullable: true })
    .isISO8601()
    .withMessage('dueDate must be a valid date')
    .custom((value) => {
      if (!value) return true;
      const due = new Date(value);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (due < today) {
        throw new Error('due_date must be a future date');
      }
      return true;
    }),
];

const updateTaskValidator = [
  ...taskIdValidator,
  body('title').optional().trim().notEmpty().withMessage('title cannot be empty'),
  body('description').optional().isString(),
  body('priority')
    .optional()
    .isIn(Task.PRIORITIES)
    .withMessage(`priority must be one of: ${Task.PRIORITIES.join(', ')}`),
  body('assigneeId')
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage('assigneeId must be a positive integer'),
  body('dueDate')
    .optional({ nullable: true })
    .isISO8601()
    .withMessage('dueDate must be a valid date')
    .custom((value) => {
      if (!value) return true;
      const due = new Date(value);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (due < today) {
        throw new Error('due_date must be a future date');
      }
      return true;
    }),
];

const updateStatusValidator = [
  ...taskIdValidator,
  body('status')
    .isIn(Task.STATUSES)
    .withMessage(`status must be one of: ${Task.STATUSES.join(', ')}`),
];

module.exports = {
  listTasksValidator,
  taskIdValidator,
  createTaskValidator,
  updateTaskValidator,
  updateStatusValidator,
};
