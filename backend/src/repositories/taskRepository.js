const { Op, literal } = require('sequelize');
const { Task, User } = require('../models');

const taskIncludes = [
  { model: User, as: 'assignee', attributes: ['id', 'name', 'email', 'role'] },
  { model: User, as: 'creator', attributes: ['id', 'name', 'email', 'role'] },
];

const findById = async (id, options = {}) => {
  return Task.findByPk(id, {
    include: taskIncludes,
    ...options,
  });
};

const create = async (data, options = {}) => {
  return Task.create(data, options);
};

const update = async (task, data, options = {}) => {
  return task.update(data, options);
};

const destroy = async (task, options = {}) => {
  return task.destroy(options);
};

const findAndCountAll = async ({
  organizationId,
  assigneeId,
  status,
  priority,
  page = 1,
  limit = 10,
}) => {
  const where = { organization_id: organizationId };

  if (assigneeId) where.assignee_id = assigneeId;
  if (status) where.status = status;
  if (priority) where.priority = priority;

  const offset = (page - 1) * limit;

  return Task.findAndCountAll({
    where,
    include: taskIncludes,
    order: [
      [literal('due_date IS NULL'), 'ASC'],
      ['due_date', 'ASC'],
      ['created_at', 'DESC'],
    ],
    limit,
    offset,
    distinct: true,
  });
};

const findAssigneeIdsInOrg = async (organizationId) => {
  const rows = await Task.findAll({
    where: {
      organization_id: organizationId,
      assignee_id: { [Op.ne]: null },
    },
    attributes: ['assignee_id'],
    group: ['assignee_id'],
    raw: true,
  });
  return rows.map((r) => r.assignee_id);
};

module.exports = {
  findById,
  create,
  update,
  destroy,
  findAndCountAll,
  findAssigneeIdsInOrg,
};
