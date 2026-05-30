const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/jwt');

const hashToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex');

const signAccessToken = (payload) =>
  jwt.sign(payload, jwtConfig.accessSecret, {
    expiresIn: jwtConfig.accessExpiresIn,
  });

const signRefreshToken = (payload) =>
  jwt.sign(payload, jwtConfig.refreshSecret, {
    expiresIn: jwtConfig.refreshExpiresIn,
  });

const verifyAccessToken = (token) =>
  jwt.verify(token, jwtConfig.accessSecret);

const verifyRefreshToken = (token) =>
  jwt.verify(token, jwtConfig.refreshSecret);

const generateOpaqueRefreshToken = () =>
  crypto.randomBytes(48).toString('hex');

module.exports = {
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  generateOpaqueRefreshToken,
};
