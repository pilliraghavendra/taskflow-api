const redisConfig = require('../config/redis');
const { getRedisClient } = require('../config/redisClient');
const logger = require('../utils/logger');

const taskListKey = (userId) => `${redisConfig.keyPrefix}tasks:user:${userId}`;

const getCachedTaskList = async (userId) => {
  try {
    const redis = getRedisClient();
    const raw = await redis.get(taskListKey(userId));
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (error) {
    logger.warn('Cache read failed', { userId, error: error.message });
    return null;
  }
};

const setCachedTaskList = async (userId, payload) => {
  try {
    const redis = getRedisClient();
    await redis.set(
      taskListKey(userId),
      JSON.stringify(payload),
      'EX',
      redisConfig.cacheTtlSeconds
    );
  } catch (error) {
    logger.warn('Cache write failed', { userId, error: error.message });
  }
};

const invalidateTaskListCache = async (userId) => {
  if (!userId) return;
  try {
    const redis = getRedisClient();
    await redis.del(taskListKey(userId));
  } catch (error) {
    logger.warn('Cache invalidation failed', { userId, error: error.message });
  }
};

const invalidateTaskListCaches = async (userIds = []) => {
  const unique = [...new Set(userIds.filter(Boolean))];
  await Promise.all(unique.map((id) => invalidateTaskListCache(id)));
};

module.exports = {
  taskListKey,
  getCachedTaskList,
  setCachedTaskList,
  invalidateTaskListCache,
  invalidateTaskListCaches,
};
