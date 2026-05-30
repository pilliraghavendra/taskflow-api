const ApiError = require('../utils/apiError');
const { verifyAccessToken } = require('../utils/token');
const userRepository = require('../repositories/userRepository');

const authenticate = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      throw new ApiError(401, 'UNAUTHORIZED', 'Access token is required');
    }

    const token = header.slice(7);
    const decoded = verifyAccessToken(token);

    const user = await userRepository.findById(decoded.sub);
    if (!user) {
      throw new ApiError(401, 'UNAUTHORIZED', 'User not found');
    }

    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
      organizationId: user.organization_id,
    };

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return next(new ApiError(401, 'UNAUTHORIZED', 'Invalid or expired access token'));
    }
    next(error);
  }
};

module.exports = authenticate;
