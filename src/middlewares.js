import { ErrClass, ErrInfo } from './err.js';

export const onlyLoginUser = (req, _res, next) => {
  if (req.user) {
    next();
    return;
  }

  throw new ErrClass(ErrInfo.LoginRequiredError);
};
