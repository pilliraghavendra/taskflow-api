const { Op } = require('sequelize');
const { User } = require('../models');

const findByEmail = async (email, options = {}) => {
  return User.scope('withPassword').findOne({
    where: { email },
    ...options,
  });
};

const findById = async (id, options = {}) => {
  return User.findByPk(id, options);
};

const create = async (data, options = {}) => {
  return User.create(data, options);
};

const emailExists = async (email, excludeUserId = null) => {
  const where = { email };
  if (excludeUserId) {
    where.id = { [Op.ne]: excludeUserId };
  }
  const count = await User.unscoped().count({ where });
  return count > 0;
};

const findAllByOrganization = async (organizationId, options = {}) => {
  return User.findAll({
    where: { organization_id: organizationId },
    order: [['created_at', 'DESC']],
    ...options,
  });
};

const update = async (user, data, options = {}) => {
  return user.update(data, options);
};

const destroy = async (user, options = {}) => {
  return user.destroy(options);
};

module.exports = {
  findByEmail,
  findById,
  create,
  emailExists,
  findAllByOrganization,
  update,
  destroy,
};
