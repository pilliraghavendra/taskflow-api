require('dotenv').config();

module.exports = {
  host: process.env.REDIS_HOST || 'localhost',
  port: Number(process.env.REDIS_PORT) || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
  cacheTtlSeconds: 300,
  keyPrefix: 'taskflow:',
};
