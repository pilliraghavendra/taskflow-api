const ApiError = require('../utils/apiError');
const { validateStatusTransition, canChangeTaskStatus } = require('../utils/taskStatus');
const taskRepository = require('../repositories/taskRepository');
const userRepository = require('../repositories/userRepository');
const cacheService = require('./cacheService');
const { ROLES } = require('../utils/constants');
const { sequelize } = require('../models');

const sanitizeTask = (task) => {
  const plain = task.get ? task.get({ plain: true }) : task;
  return {
    id: plain.id,
    title: plain.title,
    description: plain.description,
    priority: plain.priority,
    status: plain.status,
    assigneeId: plain.assignee_id,
    dueDate: plain.due_date,
    organizationId: plain.organization_id,
    createdBy: plain.created_by,
    createdAt: plain.created_at,
    updatedAt: plain.updated_at,
    assignee: plain.assignee
      ? {
          id: plain.assignee.id,
          name: plain.assignee.name,
          email: plain.assignee.email,
          role: plain.assignee.role,
        }
      : null,
    creator: plain.creator
      ? {
          id: plain.creator.id,
          name: plain.creator.name,
          email: plain.creator.email,
        }
      : null,
  };
};

const invalidateCachesForTask = async (task, previousAssigneeId = null) => {
  const ids = [task.assignee_id, previousAssigneeId];
  if (task.organization_id) {
    const orgAssignees = await taskRepository.findAssigneeIdsInOrg(
      task.organization_id
    );
    ids.push(...orgAssignees);
  }
  await cacheService.invalidateTaskListCaches(ids);
};

const assertAssigneeInOrg = async (assigneeId, organizationId) => {
  if (!assigneeId) return;
  const assignee = await userRepository.findById(assigneeId);
  if (!assignee || assignee.organization_id !== organizationId) {
    throw new ApiError(400, 'INVALID_ASSIGNEE', 'Assignee must belong to your organization');
  }
};

const assertMemberCanModify = (user, task) => {
  if (user.role !== ROLES.MEMBER) return;
  if (task.assignee_id !== user.id) {
    throw new ApiError(403, 'FORBIDDEN', 'You can only update tasks assigned to you');
  }
};

const listTasks = async (user, query) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 10));

  const filters = {
    organizationId: user.organizationId,
    status: query.status,
    priority: query.priority,
    page,
    limit,
  };

  if (user.role === ROLES.MEMBER) {
    filters.assigneeId = user.id;
  } else if (query.assignee_id || query.assigneeId) {
    filters.assigneeId = parseInt(query.assignee_id || query.assigneeId, 10);
  }

  const cacheUserId =
    user.role === ROLES.MEMBER ? user.id : filters.assigneeId || null;
  const useCache =
    Boolean(cacheUserId) &&
    !query.status &&
    !query.priority &&
    page === 1 &&
    limit === 10;

  if (useCache) {
    const cached = await cacheService.getCachedTaskList(cacheUserId);
    if (cached) {
      return { ...cached, cached: true };
    }
  }

  const { rows, count } = await taskRepository.findAndCountAll(filters);
  const payload = {
    tasks: rows.map(sanitizeTask),
    pagination: {
      page,
      limit,
      total: count,
      totalPages: Math.ceil(count / limit),
    },
    cached: false,
  };

  if (useCache && cacheUserId) {
    await cacheService.setCachedTaskList(cacheUserId, payload);
  }

  return payload;
};

const getTask = async (task) => sanitizeTask(task);

const createTask = async (user, body) => {
  await assertAssigneeInOrg(body.assigneeId, user.organizationId);

  const task = await sequelize.transaction(async (transaction) => {
    const created = await taskRepository.create(
      {
        title: body.title,
        description: body.description ?? null,
        priority: body.priority || 'MEDIUM',
        status: 'TODO',
        assignee_id: body.assigneeId ?? null,
        due_date: body.dueDate ?? null,
        organization_id: user.organizationId,
        created_by: user.id,
      },
      { transaction }
    );
    return taskRepository.findById(created.id, { transaction });
  });

  await invalidateCachesForTask(task);
  return sanitizeTask(task);
};

const updateTask = async (user, task, body) => {
  assertMemberCanModify(user, task);

  const previousAssigneeId = task.assignee_id;
  const updates = {};

  if (body.title !== undefined) updates.title = body.title;
  if (body.description !== undefined) updates.description = body.description;
  if (body.priority !== undefined) updates.priority = body.priority;
  if (body.dueDate !== undefined) updates.due_date = body.dueDate;

  if (body.assigneeId !== undefined) {
    if (user.role === ROLES.MEMBER) {
      throw new ApiError(403, 'FORBIDDEN', 'Members cannot reassign tasks');
    }
    await assertAssigneeInOrg(body.assigneeId, user.organizationId);
    updates.assignee_id = body.assigneeId;
  }

  if (body.status !== undefined) {
    throw new ApiError(
      400,
      'VALIDATION_ERROR',
      'Use PATCH /api/tasks/:id/status to update task status'
    );
  }

  await taskRepository.update(task, updates);
  const refreshed = await taskRepository.findById(task.id);
  await invalidateCachesForTask(refreshed, previousAssigneeId);
  return sanitizeTask(refreshed);
};

const updateTaskStatus = async (user, task, newStatus) => {
  if (!canChangeTaskStatus(user, task)) {
    throw new ApiError(
      403,
      'FORBIDDEN',
      'Only the task assignee, manager, or admin can change task status'
    );
  }

  validateStatusTransition(task.status, newStatus);

  const previousAssigneeId = task.assignee_id;
  await taskRepository.update(task, { status: newStatus });
  const refreshed = await taskRepository.findById(task.id);
  await invalidateCachesForTask(refreshed, previousAssigneeId);
  return sanitizeTask(refreshed);
};

const deleteTask = async (user, task) => {
  if (user.role === ROLES.MEMBER) {
    throw new ApiError(403, 'FORBIDDEN', 'Members cannot delete tasks');
  }

  const assigneeId = task.assignee_id;
  const organizationId = task.organization_id;
  await taskRepository.destroy(task);
  await cacheService.invalidateTaskListCaches([assigneeId]);
  if (organizationId) {
    const orgAssignees = await taskRepository.findAssigneeIdsInOrg(organizationId);
    await cacheService.invalidateTaskListCaches(orgAssignees);
  }
};

module.exports = {
  listTasks,
  getTask,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
};
