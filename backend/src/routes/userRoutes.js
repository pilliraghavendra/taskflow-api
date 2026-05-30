const express = require('express');
const userController = require('../controllers/userController');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/rbac');
const validate = require('../middleware/validate');
const {
  userIdValidator,
  createUserValidator,
  updateUserValidator,
} = require('../validators/userValidator');

const router = express.Router();

router.use(authenticate);

router.get('/', authorize('users:list'), userController.listUsers);

router.post(
  '/',
  authorize('users:create'),
  createUserValidator,
  validate,
  userController.createUser
);

router.get(
  '/:id',
  authorize('users:read'),
  userIdValidator,
  validate,
  userController.getUser
);

router.put(
  '/:id',
  authorize('users:update'),
  updateUserValidator,
  validate,
  userController.updateUser
);

router.delete(
  '/:id',
  authorize('users:delete'),
  userIdValidator,
  validate,
  userController.deleteUser
);

module.exports = router;
