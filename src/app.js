import cors from 'cors';
import config from 'config';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import logger, { middleware as loggerMiddleware } from './logger.js';
import passportConfig from './passport/index.js';
import { init } from './validator/index.js';
import { checkUserToken } from './passport/jwtStrategy.js';
import { loadApiDoc } from './apiDoc.js';
import { errHandler } from './err.js';
import commonRouter from './common/routes/index.js';

let apiDoc = null;
if (config.validator.enabled || config.apiDoc.enabled) {
  apiDoc = loadApiDoc(`${config.apiDoc.server}/api`);
}

const app = express();

if (config.validator.enabled) {
  logger.info('validator-enabled');
  init(apiDoc);
}

app.use(
  cors({
    origin: [
      'http://localhost:3140',
      'https://main.d29xtsttx22lwb.amplifyapp.com',
    ],
    credentials: true,
  }),
);

app.use(loggerMiddleware());
app.use(express.json({ limit: '15mb' }));
app.use(
  express.urlencoded({
    extended: true,
  }),
);

passportConfig();

const apiRouter = express.Router();

apiRouter.use('/', commonRouter);

app.use('/api', checkUserToken, apiRouter);
// token 검사

if (config.apiDoc.enabled) {
  logger.info('serving-api-doc', config.apiDoc);
  app.use(
    config.apiDoc.subUri,
    swaggerUi.serve,
    swaggerUi.setup(apiDoc, { explorer: true }),
  );
}

// err 핸들러
app.use(errHandler);

export default app;
