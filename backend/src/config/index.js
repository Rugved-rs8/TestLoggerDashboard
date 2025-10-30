
const path = require('path');
require('dotenv').config();

module.exports = {
  port: process.env.PORT || 8000,
  dataDir: process.env.DATA_DIR || path.join(process.cwd(), 'data'),
  forceFabricate: (process.env.FORCE_FABRICATE || 'false') === 'true',
  logLevel: process.env.LOG_LEVEL || 'info'
};
