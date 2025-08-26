import config from 'config';
import winston from 'winston';
import 'winston-daily-rotate-file';
import version from './version.js';

// 미구현 사항들
// - sequelize 로그
// - silent 모드

const levels = {
  error: 0,
  warn: 1,
  info: 2,
  verbose: 3,
  debug: 4,
};

const consoleLogger = winston.createLogger({
  level: config.log.console.level,
  levels,
  transports: [
    new winston.transports.Console({
      json: false,
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.colorize(),
        winston.format.printf((info) => {
          return `${info.timestamp} - ${info.level}: ${info.message} ${
            info.params !== undefined ? JSON.stringify(info.params) : ''
          }`;
        }),
      ),
    }),
  ],
  exitOnError: false,
});

const fileLogger = winston.createLogger({
  level: config.log.file.level,
  levels,
  transports: [
    new winston.transports.DailyRotateFile({
      filename: `logs/${config.log.file.prefix}%DATE%.log`,
      datePattern: 'YYYY-MM-DD',
      zippedArchive: false,
      json: true,
      format: winston.format.combine(
        winston.format((info) => ({ ...info, version: version.tag }))(),
        winston.format.timestamp(),
        winston.format.json(),
      ),
      colorize: false,
    }),
  ],
  exitOnError: false,
});

const logger = {
  log: (logLevel, message, params) => {
    consoleLogger.log(logLevel, { message, params });
    fileLogger.log(logLevel, { message, params });
  },
  error: (message, params) => {
    consoleLogger.error({ message, params });
    fileLogger.error({ message, params });
  },
  warn: (message, params) => {
    consoleLogger.warn({ message, params });
    fileLogger.warn({ message, params });
  },
  info: (message, params) => {
    consoleLogger.info({ message, params });
    fileLogger.info({ message, params });
  },
  verbose: (message, params) => {
    consoleLogger.verbose({ message, params });
    fileLogger.verbose({ message, params });
  },
  debug: (message, params) => {
    consoleLogger.debug({ message, params });
    fileLogger.debug({ message, params });
  },
};

export const middleware = () => (req, res, next) => {
  if (req.url === '/api/dev/health') {
    next();
    return;
  }

  const startTime = process.hrtime();

  res.on('finish', () => {
    const timeElapsed = process.hrtime(startTime);
    const responseTime = timeElapsed[0] * 1000 + timeElapsed[1] / 1e6;

    let clinetApp = req.header('cheezeproject-app');
    try {
      clinetApp = JSON.parse(clinetApp);
    } catch (err) {
      // JSON이 아닐 경우 문자열 그대로 남긴다
    }
    const clinetLoc = req.header('cheezeproject-loc');

    let user;
    if (req.user) {
      user = {
        id: req.user.id,
        name: req.user.name,
        email: req.user.email,
      };
    }

    logger.info('http-request', {
      method: req.method,
      url: req.originalUrl || req.url,
      status: res.statusCode,
      responseTime,
      remoteAddr: req.ip,
      user,
      clinetApp,
      clinetLoc,
    });
  });

  next();
};

export default logger;
