const ms = require('ms');
const ApiError = require('../utils/apiError');
const { hashPassword, comparePassword } = require('../utils/password');
const {
  hashToken,
  signAccessToken,
  generateOpaqueRefreshToken,
} = require('../utils/token');
const userRepository = require('../repositories/userRepository');
const organizationRepository = require('../repositories/organizationRepository');
const refreshTokenRepository = require('../repositories/refreshTokenRepository');
const jwtConfig = require('../config/jwt');
const { sequelize } = require('../models');

const buildTokenPayload = (user) => ({
  sub: user.id,
  email: user.email,
  role: user.role,
  organizationId: user.organization_id,
});

const issueTokenPair = async (user, transaction) => {
  const accessToken = signAccessToken(buildTokenPayload(user));
  const refreshToken = generateOpaqueRefreshToken();
  const storedToken = hashToken(refreshToken);
  const expiresAt = new Date(Date.now() + ms(jwtConfig.refreshExpiresIn));

  await refreshTokenRepository.create(
    {
      user_id: user.id,
      token: storedToken,
      expires_at: expiresAt,
    },
    { transaction }
  );

  return { accessToken, refreshToken, expiresIn: jwtConfig.accessExpiresIn };
};

const sanitizeUser = (user) => ({
  id: user.id,
  email: user.email,
  name: user.name,
  role: user.role,
  organizationId: user.organization_id,
});

const register = async ({
  email,
  password,
  name,
  organizationName,
  role = 'MEMBER',
}) => {
  const exists = await userRepository.emailExists(email);
  if (exists) {
    throw new ApiError(409, 'EMAIL_EXISTS', 'Email is already registered');
  }

  const passwordHash = await hashPassword(password);

  const result = await sequelize.transaction(async (transaction) => {
    const organization = await organizationRepository.create(
      { name: organizationName },
      { transaction }
    );

    const user = await userRepository.create(
      {
        email,
        password: passwordHash,
        name,
        role,
        organization_id: organization.id,
      },
      { transaction }
    );

    const tokens = await issueTokenPair(user, transaction);
    return { user, tokens };
  });

  return {
    user: sanitizeUser(result.user),
    ...result.tokens,
  };
};

const login = async ({ email, password }) => {
  const user = await userRepository.findByEmail(email);
  if (!user) {
    throw new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  }

  const valid = await comparePassword(password, user.password);
  if (!valid) {
    throw new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  }

  const tokens = await sequelize.transaction(async (transaction) => {
    return issueTokenPair(user, transaction);
  });

  return {
    user: sanitizeUser(user),
    ...tokens,
  };
};

const refresh = async ({ refreshToken }) => {
  const storedToken = hashToken(refreshToken);
  const stored = await refreshTokenRepository.findValidByToken(storedToken);

  if (!stored) {
    throw new ApiError(401, 'INVALID_REFRESH_TOKEN', 'Refresh token is invalid or expired');
  }

  const user = await userRepository.findById(stored.user_id);
  if (!user) {
    throw new ApiError(401, 'INVALID_REFRESH_TOKEN', 'Refresh token is invalid or expired');
  }

  const newRefreshToken = generateOpaqueRefreshToken();
  const newStoredToken = hashToken(newRefreshToken);
  const expiresAt = new Date(Date.now() + ms(jwtConfig.refreshExpiresIn));

  await sequelize.transaction(async (transaction) => {
    await refreshTokenRepository.deleteByToken(storedToken, { transaction });
    await refreshTokenRepository.create(
      {
        user_id: user.id,
        token: newStoredToken,
        expires_at: expiresAt,
      },
      { transaction }
    );
  });

  const accessToken = signAccessToken(buildTokenPayload(user));

  return {
    accessToken,
    refreshToken: newRefreshToken,
    expiresIn: jwtConfig.accessExpiresIn,
  };
};

const logout = async ({ refreshToken, userId }) => {
  if (refreshToken) {
    const storedToken = hashToken(refreshToken);
    await refreshTokenRepository.deleteByToken(storedToken);
  } else if (userId) {
    await refreshTokenRepository.deleteAllForUser(userId);
  }
};

module.exports = {
  register,
  login,
  refresh,
  logout,
};
