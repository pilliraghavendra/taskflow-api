const Redis = require('ioredis');
const redisConfig = require('./redis');
const logger = require('../utils/logger');

let client = null;

const createRedisClient = () => {
  const instance = new Redis({
    host: redisConfig.host,
    port: redisConfig.port,
    password: redisConfig.password || undefined,
    maxRetriesPerRequest: 1,
    connectTimeout: 2000,
    retryStrategy: () => null,
    lazyConnect: true,
  });

  instance.on('error', (err) => {
    logger.error('Redis connection error', { error: err.message });
  });

  return instance;
};

const getRedisClient = () => {
  if (!client) {
    client = createRedisClient();
  }
  return client;
};

const connectRedis = async () => {
  const redis = getRedisClient();
  await redis.connect();
  await redis.ping();
  logger.info('Redis connection established');
  return redis;
};

const disconnectRedis = async () => {
  if (client) {
    await client.quit();
    client = null;
  }
};

module.exports = {
  getRedisClient,
  connectRedis,
  disconnectRedis,
};
