const ApiError = require('../utils/apiError');
const PERMISSIONS = require('../config/permissions');

/**
 * RBAC middleware — checks role against permission map.
 * Must run after authenticate middleware.
 */
const authorize = (permission) => (req, res, next) => {
  const allowedRoles = PERMISSIONS[permission];

  if (!allowedRoles) {
    return next(
      new ApiError(500, 'RBAC_CONFIG_ERROR', `Unknown permission: ${permission}`)
    );
  }

  if (!req.user) {
    return next(new ApiError(401, 'UNAUTHORIZED', 'Authentication required'));
  }

  if (!allowedRoles.includes(req.user.role)) {
    return next(
      new ApiError(403, 'FORBIDDEN', 'You do not have permission to perform this action')
    );
  }

  next();
};

module.exports = authorize;
