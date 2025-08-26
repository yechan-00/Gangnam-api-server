import { jwtStrategy } from './jwtStrategy.js';

const passportConfig = () => {
  // jwt 로그인
  jwtStrategy();
};

export default passportConfig;
