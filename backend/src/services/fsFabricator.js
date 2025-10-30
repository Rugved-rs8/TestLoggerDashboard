
const fse = require('fs-extra');
const path = require('path');
const config = require('../config');
const crypto = require('crypto');
const logger = require('../utils/logger');

async function createIfNeeded() {
  const base = config.dataDir;
  await fse.ensureDir(base);
  const marker = path.join(base, '.fabricated');
  if (!config.forceFabricate && await fse.pathExists(marker)) {
    logger.info('Fabricated tree already exists, skipping fabrication');
    return;
  }

  logger.info('Creating fabricated filesystem under ' + base);
  if (config.forceFabricate) {
    await fse.remove(base);
    await fse.ensureDir(base);
  }

  const treeRoot = path.join(base, 'test_pipeline_results');
  await fse.ensureDir(treeRoot);

  const job1 = path.join(treeRoot, 'job_12345');
  const job2 = path.join(treeRoot, 'job_12346');
  await fse.ensureDir(job1);
  await fse.ensureDir(job2);
  await fse.ensureDir(path.join(job1, 'artifacts'));

  // create log files
  await fse.writeFile(path.join(job1, 'integration_test.log'), generateLog('Integration Test', 200));
  await fse.writeFile(path.join(job1, 'unit_test.log'), generateLog('Unit Test', 120));
  await fse.writeFile(path.join(job2, 'system_test.log'), generateLog('System Test', 90));
  await fse.writeFile(path.join(job1, 'artifacts', 'report.html'), '<html><body><h1>Report</h1></body></html>');

  // create a fake binary-like file
  const img = crypto.randomBytes(1024);
  await fse.writeFile(path.join(job1, 'artifacts', 'screenshot1.png'), img);

  await fse.writeFile(marker, `fabricated:${new Date().toISOString()}`);
  logger.info('Fabrication complete');
}

function generateLog(title, lines=100) {
  const header = `${title} - fabricated log\n`;
  const body = Array.from({length: lines}).map((_,i)=>`[${new Date().toISOString()}] line ${i+1} - message`).join('\n');
  return header + body + '\n';
}

module.exports = { createIfNeeded };
