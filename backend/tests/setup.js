const { execSync } = require('child_process');
const path = require('path');

require('dotenv').config({
  path: path.resolve(__dirname, '../.env.test'),
});

const { connectDatabase, sequelize } = require('../src/models');
const { connectRedis, disconnectRedis } = require('../src/config/redisClient');

beforeAll(async () => {
  execSync('npx sequelize-cli db:migrate', {
    cwd: path.resolve(__dirname, '..'),
    env: { ...process.env, NODE_ENV: 'test' },
    stdio: 'inherit',
  });
  await connectDatabase();
  await connectRedis();
});

beforeEach(async () => {
  await sequelize.query('SET FOREIGN_KEY_CHECKS = 0');
  await sequelize.truncate({ cascade: true, restartIdentity: true });
  await sequelize.query('SET FOREIGN_KEY_CHECKS = 1');
});

afterAll(async () => {
  await disconnectRedis();
  await sequelize.close();
});
