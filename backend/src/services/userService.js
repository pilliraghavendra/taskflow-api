const ApiError = require('../utils/apiError');
const { hashPassword } = require('../utils/password');
const userRepository = require('../repositories/userRepository');

const sanitizeUser = (user) => ({
  id: user.id,
  email: user.email,
  name: user.name,
  role: user.role,
  organizationId: user.organization_id,
  createdAt: user.created_at,
});

const listUsers = async (actor) => {
  const users = await userRepository.findAllByOrganization(actor.organizationId);
  return users.map(sanitizeUser);
};

const getUser = async (actor, userId) => {
  const user = await userRepository.findById(userId);
  if (!user || user.organization_id !== actor.organizationId) {
    throw new ApiError(404, 'USER_NOT_FOUND', 'User not found');
  }
  return sanitizeUser(user);
};

const createUser = async (actor, body) => {
  const exists = await userRepository.emailExists(body.email);
  if (exists) {
    throw new ApiError(409, 'EMAIL_EXISTS', 'Email is already registered');
  }

  const passwordHash = await hashPassword(body.password);
  const user = await userRepository.create({
    email: body.email,
    password: passwordHash,
    name: body.name,
    role: body.role,
    organization_id: actor.organizationId,
  });

  return sanitizeUser(user);
};

const updateUser = async (actor, userId, body) => {
  const user = await userRepository.findById(userId);
  if (!user || user.organization_id !== actor.organizationId) {
    throw new ApiError(404, 'USER_NOT_FOUND', 'User not found');
  }

  if (body.email && body.email !== user.email) {
    const exists = await userRepository.emailExists(body.email, userId);
    if (exists) {
      throw new ApiError(409, 'EMAIL_EXISTS', 'Email is already registered');
    }
  }

  const updates = {};
  if (body.name !== undefined) updates.name = body.name;
  if (body.email !== undefined) updates.email = body.email;
  if (body.role !== undefined) updates.role = body.role;
  if (body.password) {
    updates.password = await hashPassword(body.password);
  }

  await userRepository.update(user, updates);
  const refreshed = await userRepository.findById(userId);
  return sanitizeUser(refreshed);
};

const deleteUser = async (actor, userId) => {
  if (actor.id === userId) {
    throw new ApiError(400, 'INVALID_OPERATION', 'You cannot delete your own account');
  }

  const user = await userRepository.findById(userId);
  if (!user || user.organization_id !== actor.organizationId) {
    throw new ApiError(404, 'USER_NOT_FOUND', 'User not found');
  }

  await userRepository.destroy(user);
};

module.exports = {
  listUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
};
