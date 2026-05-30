const createApp = require('../../src/app');

let app;

const getApp = () => {
  if (!app) {
    app = createApp();
  }
  return app;
};

module.exports = { getApp };
