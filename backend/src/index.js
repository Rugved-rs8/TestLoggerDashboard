
const app = require('./app');
const config = require('./config');
const fabricator = require('./services/fsFabricator');
const logger = require('./utils/logger');

(async () => {
  try {
    await fabricator.createIfNeeded();
    app.listen(config.port, () => {
      logger.info(`Backend listening on port ${config.port}`);
    });
  } catch (err) {
    logger.error('Startup failed', err);
    process.exit(1);
  }
})();
