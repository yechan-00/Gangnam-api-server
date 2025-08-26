/* eslint-disable no-await-in-loop */
import config from 'config';
import models from '../db.js';
import logger from '../logger.js';
import { sleep } from '../utils.js';

// test jobs
import crash from './jobs/crash.js';

const State = {
  idle: 1,
  running: 2,
  stopping: 3,
};

let state = State.idle;
const jobs = [];

const tick = async () => {
  if (state === State.stopping) {
    state = State.idle;
    return;
  }

  for (const job of jobs) {
    try {
      if (await job.condition()) {
        logger.info('scheduler-start-job', { job: job.name });
        const startTime = process.hrtime();
        await job.run();
        const timeElapsed = process.hrtime(startTime);
        const sec = timeElapsed[0];
        const ms = (timeElapsed[1] / 1000000).toFixed(3);
        const timeStr = `${sec} sec ${ms} ms`;
        logger.info('scheduler-end-job', { job: job.name, time: timeStr });
      }
    } catch (err) {
      if (err.message === 'sentry-test-crash') {
        throw err;
      }
      logger.error('scheduler-job-error', { job: job.name, err: err.stack });
    }
  }

  switch (state) {
    case State.running:
      setTimeout(tick, config.scheduler.tickInterval);
      break;

    case State.stopping:
      await models.sequelize.close();
      state = State.idle;
      break;

    default:
      logger.error('invalid-scheduler-state', { state });
      state = State.idle;
  }
};

const start = () => {
  if (state !== State.idle) {
    logger.error('invalid-scheduler-state', { state });
    return;
  }

  jobs.push(crash());
  logger.info('scheduler-started');

  state = State.running;
  tick();
};

async function stop() {
  if (state !== State.running) {
    logger.error('invalid-scheduler-state', { state });
    return;
  }

  logger.info('scheduler-stopping');

  state = State.stopping;
  while (state === State.stopping) {
    await sleep(config.scheduler.stopCheckInterval);
  }

  logger.info('scheduler-stopped');
}

export default { start, stop };
