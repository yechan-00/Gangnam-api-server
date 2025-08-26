// import admin from 'firebase-admin';
import logger from '../logger.js';
import scheduler from './scheduler.js';
// import { serviceAccountKey } from '../serviceAccountKey.js';

// admin.initializeApp({
//   credential: admin.credential.cert(serviceAccountKey),
// });

scheduler.start();

process.on('SIGINT', async () => {
  logger.info('start-graceful-shutdown');
  await scheduler.stop();
});
