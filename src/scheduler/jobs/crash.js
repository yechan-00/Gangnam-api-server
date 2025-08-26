import fs from 'fs';
import logger from '../../logger.js';

/*
  Sentry 테스트를 위한 크래시 잡
*/

const crashTriggerFile = './crash-test.tmp';

async function condition() {
  return fs.existsSync(crashTriggerFile);
}

async function run() {
  fs.unlinkSync(crashTriggerFile);
  logger.error('lets-crash');
  throw new Error('sentry-test-crash');
}

export default () => ({
  name: 'crash',
  condition,
  run,
});
