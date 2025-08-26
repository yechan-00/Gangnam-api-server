import config from 'config';
import http from 'http';
import app from './app.js';
import scheduler from './scheduler/scheduler.js';

app.set('port', config.bind.port);

const server = http.createServer(app);
server.listen(config.bind.port, config.bind.address);
server.on('listening', () => {
  // eslint-disable-next-line no-console
  console.log(
    `Server is listening on ${config.bind.address}:${config.bind.port}`,
  );
  if (config.scheduler.runInApiServer) {
    scheduler.start();
    // todo : scheduler를 api 서버에서 실행하도록 설정
  }
});
