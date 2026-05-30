const { Op } = require('sequelize');
const { RefreshToken } = require('../models');

const create = async (data, options = {}) => {
  return RefreshToken.create(data, options);
};

const findValidByToken = async (tokenValue) => {
  return RefreshToken.findOne({
    where: {
      token: tokenValue,
      expires_at: { [Op.gt]: new Date() },
    },
  });
};

const deleteByToken = async (tokenValue, options = {}) => {
  return RefreshToken.destroy({
    where: { token: tokenValue },
    ...options,
  });
};

const deleteAllForUser = async (userId, options = {}) => {
  return RefreshToken.destroy({
    where: { user_id: userId },
    ...options,
  });
};

module.exports = {
  create,
  findValidByToken,
  deleteByToken,
  deleteAllForUser,
};
