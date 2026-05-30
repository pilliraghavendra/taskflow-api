const database = require('./database');
const jwt = require('./jwt');
const redis = require('./redis');

module.exports = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 3000,
  database,
  jwt,
  redis,
  logLevel: process.env.LOG_LEVEL || 'info',
};
