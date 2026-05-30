const ApiError = require('../utils/apiError');
const { canChangeTaskStatus } = require('../utils/taskStatus');

/**
 * Ensures only assignee, MANAGER, or ADMIN can change task status.
 * Requires loadTask + authenticate beforehand.
 */
const requireTaskStatusPermission = (req, res, next) => {
  if (!req.task) {
    return next(new ApiError(500, 'MIDDLEWARE_ERROR', 'Task not loaded'));
  }

  if (!canChangeTaskStatus(req.user, req.task)) {
    return next(
      new ApiError(
        403,
        'FORBIDDEN',
        'Only the task assignee, manager, or admin can change task status'
      )
    );
  }

  next();
};

module.exports = requireTaskStatusPermission;
