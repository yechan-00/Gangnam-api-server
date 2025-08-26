module.exports = {
  bind: {
    address: '0.0.0.0',
    port: process.env.PORT || 3210,
  },
  log: {
    console: {
      level: 'info',
    },
    file: {
      level: 'verbose',
      prefix: 'api-',
    },
  },
  apiDoc: {
    enabled: true,
    subUri: '/swagger',
    server: 'http://localhost:3210', // 브라우저 문서에서 접속할 API 서버 주소
  },
  validator: {
    enabled: process.env.CP_ENABLE_VALIDATOR !== 'false', // 환경변수를 false로 설정하지 않으면 기본 활성화
  },
  scheduler: {
    runInApiServer: true,
    tickInterval: 1000,
    stopCheckInterval: 200,
  },
  sequelize: {
    host: process.env.CP_DB_HOST || '127.0.0.1',
    port: process.env.CP_DB_PORT || '3306',
    username: process.env.CP_DB_USER || 'root',
    password: process.env.CP_DB_PASSWORD || 'password',
    database: process.env.CP_DB_DATABASE || 'trackerColly',
    dialect: 'mysql',
    define: {
      charset: 'utf8mb4',
      dialectOptions: {
        collate: 'utf8mb4_general_ci',
      },
    },
    logging: false,
  },
  JWT: {
    JWT_SECRET: `2PqOIawnAaJZMR7pyBhrz8x4IJRdjgFF`,
  },
  mailer: {
    // runInApiServer: true,
    transport: {
      host: 'smtp.gmail.com',
      secure: true,
      auth: {
        user: process.env.CP_SMTP_USERNAME,
        pass: process.env.CP_SMTP_PASSWORD,
      },
    },
    from: '"트래커콜리" <btov.kr@gmail.com>',
  },
};
