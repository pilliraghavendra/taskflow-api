const express = require('express');
const taskController = require('../controllers/taskController');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/rbac');
const loadTask = require('../middleware/loadTask');
const requireTaskStatusPermission = require('../middleware/canChangeTaskStatus');
const validate = require('../middleware/validate');
const {
  listTasksValidator,
  taskIdValidator,
  createTaskValidator,
  updateTaskValidator,
  updateStatusValidator,
} = require('../validators/taskValidator');

const router = express.Router();

router.use(authenticate);

router.get(
  '/',
  authorize('tasks:list'),
  listTasksValidator,
  validate,
  taskController.listTasks
);

router.post(
  '/',
  authorize('tasks:create'),
  createTaskValidator,
  validate,
  taskController.createTask
);

router.get(
  '/:id',
  authorize('tasks:read'),
  taskIdValidator,
  validate,
  loadTask,
  taskController.getTask
);

router.put(
  '/:id',
  authorize('tasks:update'),
  updateTaskValidator,
  validate,
  loadTask,
  taskController.updateTask
);

router.patch(
  '/:id/status',
  authorize('tasks:change_status'),
  updateStatusValidator,
  validate,
  loadTask,
  requireTaskStatusPermission,
  taskController.updateTaskStatus
);

router.delete(
  '/:id',
  authorize('tasks:delete'),
  taskIdValidator,
  validate,
  loadTask,
  taskController.deleteTask
);

module.exports = router;
