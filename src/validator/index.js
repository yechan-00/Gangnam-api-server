import _ from 'lodash';
import apiSchemaBuilder from 'api-schema-builder';
import { ErrInfo, ErrClass } from '../err.js';
import resolve from './resolve.js';
import logger from '../logger.js';

// 원본 소스: https://github.com/PayU/openapi-validator-middleware
// 우리 프로젝트에서 사용하기 좋도록 필요한 내용만 가져와서 수정함
// 현재는 validation에 실패하더라도 로그만 남기고 계속 수행한다

// coerceTypes 기본값이 array로 되어 있어서 타입 변환이 일어난다.
// 타입 변환이 일어나면 req.query.myTags === 'true' 이렇게 하면 안되고 req.query.myTags == true로 해야 한다.
// 즉 validation 유무에 따라 로직이 바뀌어야 한다.
// 하지만 타입 변환을 끄면 API 문서에서 모두 string으로 명시해야 하므로 추가 타입 정보를 잃어버리게 된다.
// 이를 절충 하기 위해 타입 변환을 허락하되 _.deepClone으로 복사해서 원본에는 영향을 주지 않도록 한다.

let schemas;

export const init = (apiDoc) => {
  const options = {
    buildRequests: true,
    buildResponses: false,
    // 아래 옵션으로 자동 변환을 끌 수 있다.
    // ajvConfigParams: {
    //   coerceTypes: false,
    // },
  };
  schemas = apiSchemaBuilder.buildSchemaSync(apiDoc, options);

  // 루트 URL은 문서에서 '/'로 명시할 수 밖에 없어서 끝의 /가 등록되는 문제를 임시 수정
  schemas['/api'] = schemas['/api/'];
  delete schemas['/api/'];
};

function validateBody(schema, context) {
  const { path, method, contentType, body } = context;

  if (!schema.body) {
    if (!_.isEmpty(body)) {
      logger.warn('body-must-empty', { path, method, body });
      return 'body-must-empty';
    }
    return null;
  }

  const validator = schema.body[contentType];
  if (!validator) {
    logger.error('invalid-content-type', { path, method, contentType });
    return 'invalid-content-type';
  }

  if (!validator.validate(body)) {
    logger.error('body-validation-failed', {
      path,
      method,
      contentType,
      body: context.options.logBody ? body : undefined,
      errors: validator.errors,
    });
    return validator.errors;
  }

  return null;
}

function validateParams(schema, context) {
  const { path, method, headers, params, query, files } = context;

  if (!schema.parameters) {
    return null;
  }

  const validator = schema.parameters;
  if (!validator.validate({ query, headers, path: params, files })) {
    logger.error('param-validation-failed', {
      path,
      method,
      query,
      params,
      errors: validator.errors,
    });
    return validator.errors;
  }

  return null;
}

export const validate = (inOptions) => (req, _res, next) => {
  try {
    const options = { block: true, logBody: true, ...inOptions };
    let contentType = req.headers['content-type'];
    if (contentType) {
      contentType = contentType.split(';')[0].trim();
    }

    // 우리가 사용하는 files와 형식이 맞지 않아서 일단 비활성화
    // let files;
    // if (req.file || req.files) {
    //   files = req.files ? req.files : [];
    //   if (req.file) {
    //     files.push(req.file);
    //   }
    // }

    const path = req.baseUrl.concat(req.route.path).replace(/\/$/, '');

    const context = {
      options,
      path,
      headers: req.headers,
      contentType,
      params: req.params,
      query: _.cloneDeep(req.query),
      method: req.method.toLowerCase(),
      body: req.body,
      files: [],
    };

    const schema = resolve(schemas, context.path, context.method);
    if (!schema) {
      logger.error('schema-not-found', {
        path: context.path,
        method: context.method,
      });
      if (options.block) {
        const errInfo = { ...ErrInfo.Internal, params: 'schema-not-found' };
        next(new ErrClass(errInfo));
      } else {
        next();
      }
      return;
    }

    const paramErr = validateParams(schema, context);
    if (paramErr && options.block) {
      const errInfo = { ...ErrInfo.BadRequest, params: paramErr };
      next(new ErrClass(errInfo));
      return;
    }

    const bodyErr = validateBody(schema, context);
    if (bodyErr && options.block) {
      const errInfo = { ...ErrInfo.BadRequest, params: bodyErr };
      next(new ErrClass(errInfo));
      return;
    }

    next();
  } catch (err) {
    logger.error('validation-error', {
      path: req.route.path,
      method: req.method,
      err: err.stack,
    });

    // validate 코드에서 문제가 생긴다면 일단 무시하고 서비스가 계속 진행하도록 한다
    next();
  }
};
