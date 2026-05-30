const { ROLES } = require('../utils/constants');

/**
 * Permission map for RBAC middleware.
 * Organization-scoped resources use the same org as req.user.organizationId.
 */
const PERMISSIONS = {
  'users:list': [ROLES.ADMIN, ROLES.MANAGER],
  'users:read': [ROLES.ADMIN],
  'users:create': [ROLES.ADMIN],
  'users:update': [ROLES.ADMIN],
  'users:delete': [ROLES.ADMIN],

  'tasks:list': [ROLES.ADMIN, ROLES.MANAGER, ROLES.MEMBER],
  'tasks:read': [ROLES.ADMIN, ROLES.MANAGER, ROLES.MEMBER],
  'tasks:create': [ROLES.ADMIN, ROLES.MANAGER],
  'tasks:update': [ROLES.ADMIN, ROLES.MANAGER, ROLES.MEMBER],
  'tasks:delete': [ROLES.ADMIN, ROLES.MANAGER],
  'tasks:assign': [ROLES.ADMIN, ROLES.MANAGER],
  'tasks:change_status': [ROLES.ADMIN, ROLES.MANAGER, ROLES.MEMBER],
};

module.exports = PERMISSIONS;
