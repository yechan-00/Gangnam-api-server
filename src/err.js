/* eslint-disable no-console */
import multer from 'multer';

export const ErrInfo = {
  Internal: { statusCode: 500, code: 1, message: 'internal error' },
  NotFound: { statusCode: 404, code: 2, message: 'not found' },
  UnAuthorized: {
    statusCode: 401,
    code: 3,
    message: 'unauthorized',
    logLevel: 'warn',
  },
  BadRequest: { statusCode: 400, code: 4, message: 'bad request' },
  LoginRequiredError: {
    statusCode: 400,
    code: 5,
    message: '로그인이 필요합니다.',
  },
  UserNotExist: {
    statusCode: 400,
    code: 6,
    message: '해당 이메일이 존재하지 않습니다.',
  },
  InvalidEmailVerifyCode: {
    statusCode: 400,
    code: 7,
    message: '유효하지 않은 이메일 인증 코드입니다.',
  },
  UserAlreadyExist: {
    statusCode: 400,
    code: 8,
    message: '이미 사용한 이메일입니다.',
  },
  WorkspaceUserNotExist: {
    statusCode: 400,
    code: 9,
    message: '워크스페이스 사용자가 존재하지 않습니다.',
  },
};

class CustomError extends Error {
  constructor(errInfo) {
    super(errInfo);
    this.statusCode = errInfo.statusCode;
    this.message = errInfo.message;
    this.code = errInfo.code;
    this.logLevel = errInfo.logLevel;
    this.params = errInfo.params;
  }
}

export const errHandler = (err, _req, res, _next) => {
  let resErr;

  res.set('Cache-Control', 'no-store');
  if (err instanceof CustomError) {
    resErr = err;
  } else if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      resErr = new CustomError(ErrInfo.FileTooLarge);
    } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      resErr = new CustomError(ErrInfo.UnexpectedFile);
    } else if (err.code === 'LIMIT_FILE_COUNT') {
      resErr = new CustomError(ErrInfo.LimitFileCount);
    } else {
      resErr = new CustomError(ErrInfo.Internal);
    }
  } else if (err.parent && err.parent.code === 'ER_DUP_ENTRY') {
    // db query error
    resErr = new CustomError(ErrInfo.DuplicatedValue);
  } else {
    // resErr = new TockError(ErrInfo.Internal);
    console.error({ err, stack: err.stack });
    resErr = new CustomError({
      statusCode: 500,
      code: 1,
      message: err.toString(),
    });
  }

  res.status(resErr.statusCode).send({
    message: resErr.message,
    code: resErr.code,
    params: resErr.params,
  });
};

export const ErrClass = CustomError;
