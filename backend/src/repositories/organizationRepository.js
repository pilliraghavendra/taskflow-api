const { Organization } = require('../models');

const findById = async (id, options = {}) => {
  return Organization.findByPk(id, options);
};

const create = async (data, options = {}) => {
  return Organization.create(data, options);
};

module.exports = {
  findById,
  create,
};
