const userService = require('../services/userService');
const asyncHandler = require('../utils/asyncHandler');

const listUsers = asyncHandler(async (req, res) => {
  const users = await userService.listUsers(req.user);
  res.status(200).json({
    status: 200,
    message: 'Users retrieved',
    data: users,
  });
});

const getUser = asyncHandler(async (req, res) => {
  const user = await userService.getUser(req.user, parseInt(req.params.id, 10));
  res.status(200).json({
    status: 200,
    message: 'User retrieved',
    data: user,
  });
});

const createUser = asyncHandler(async (req, res) => {
  const user = await userService.createUser(req.user, req.body);
  res.status(201).json({
    status: 201,
    message: 'User created',
    data: user,
  });
});

const updateUser = asyncHandler(async (req, res) => {
  const user = await userService.updateUser(
    req.user,
    parseInt(req.params.id, 10),
    req.body
  );
  res.status(200).json({
    status: 200,
    message: 'User updated',
    data: user,
  });
});

const deleteUser = asyncHandler(async (req, res) => {
  await userService.deleteUser(req.user, parseInt(req.params.id, 10));
  res.status(200).json({
    status: 200,
    message: 'User deleted',
  });
});

module.exports = {
  listUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
};
