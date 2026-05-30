const ApiError = require('./apiError');

const ALLOWED_TRANSITIONS = {
  TODO: ['IN_PROGRESS', 'BLOCKED'],
  IN_PROGRESS: ['IN_REVIEW', 'BLOCKED'],
  IN_REVIEW: ['DONE', 'BLOCKED'],
  BLOCKED: ['TODO', 'IN_PROGRESS', 'IN_REVIEW'],
  DONE: [],
};

const validateStatusTransition = (currentStatus, newStatus) => {
  if (currentStatus === newStatus) {
    return;
  }

  const allowed = ALLOWED_TRANSITIONS[currentStatus] || [];
  if (!allowed.includes(newStatus)) {
    throw new ApiError(
      400,
      'INVALID_STATUS_TRANSITION',
      `Cannot transition task from ${currentStatus} to ${newStatus}`
    );
  }
};

const canChangeTaskStatus = (user, task) => {
  if (user.role === 'ADMIN' || user.role === 'MANAGER') {
    return true;
  }
  return task.assignee_id === user.id;
};

module.exports = {
  ALLOWED_TRANSITIONS,
  validateStatusTransition,
  canChangeTaskStatus,
};
