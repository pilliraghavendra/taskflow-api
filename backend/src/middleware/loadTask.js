const ApiError = require('../utils/apiError');
const taskRepository = require('../repositories/taskRepository');

const loadTask = async (req, res, next) => {
  try {
    const task = await taskRepository.findById(req.params.id);
    if (!task) {
      throw new ApiError(404, 'TASK_NOT_FOUND', 'Task not found');
    }

    if (task.organization_id !== req.user.organizationId) {
      throw new ApiError(404, 'TASK_NOT_FOUND', 'Task not found');
    }

    if (req.user.role === 'MEMBER' && task.assignee_id !== req.user.id) {
      throw new ApiError(403, 'FORBIDDEN', 'You can only access tasks assigned to you');
    }

    req.task = task;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = loadTask;
