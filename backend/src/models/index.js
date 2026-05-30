const { Sequelize } = require('sequelize');
const config = require('../config');
const logger = require('../utils/logger');

const env = config.env;
const dbConfig = config.database[env];

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  dbConfig
);

const Organization = require('./organization')(sequelize);
const User = require('./user')(sequelize);
const RefreshToken = require('./refreshToken')(sequelize);
const Task = require('./task')(sequelize);

Organization.hasMany(User, { foreignKey: 'organization_id', as: 'users' });
User.belongsTo(Organization, {
  foreignKey: 'organization_id',
  as: 'organization',
});

User.hasMany(RefreshToken, { foreignKey: 'user_id', as: 'refreshTokens' });
RefreshToken.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

Organization.hasMany(Task, { foreignKey: 'organization_id', as: 'tasks' });
Task.belongsTo(Organization, {
  foreignKey: 'organization_id',
  as: 'organization',
});

User.hasMany(Task, { foreignKey: 'assignee_id', as: 'assignedTasks' });
Task.belongsTo(User, { foreignKey: 'assignee_id', as: 'assignee' });

User.hasMany(Task, { foreignKey: 'created_by', as: 'createdTasks' });
Task.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

const db = {
  sequelize,
  Sequelize,
  Organization,
  User,
  RefreshToken,
  Task,
};

const connectDatabase = async () => {
  try {
    await sequelize.authenticate();
    logger.info('Database connection established');
  } catch (error) {
    logger.error('Unable to connect to database', { error: error.message });
    throw error;
  }
};

module.exports = { ...db, connectDatabase };
