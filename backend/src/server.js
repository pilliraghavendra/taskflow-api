require('dotenv').config();

const createApp = require('./app');
const config = require('./config');
const { connectDatabase } = require('./models');
const { connectRedis } = require('./config/redisClient');
const logger = require('./utils/logger');

const validateEnv = () => {
  const required = ['JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET'];
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
};

const start = async () => {
  validateEnv();
    await connectDatabase();

    try {
      await connectRedis();
    } catch (redisError) {
      if (process.env.REDIS_OPTIONAL === 'true' || config.env === 'development') {
        logger.warn('Redis unavailable — API will run without caching', {
          error: redisError.message,
        });
      } else {
        throw redisError;
      }
    }

  const app = createApp();
  const server = app.listen(config.port, () => {
    logger.info(`TaskFlow API listening on port ${config.port}`, {
      env: config.env,
      docs: `http://localhost:${config.port}/api-docs`,
    });
  });

  return server;
};

if (require.main === module) {
  start().catch((error) => {
    logger.error('Failed to start server', { error: error.message });
    process.exit(1);
  });
}

module.exports = { start };
