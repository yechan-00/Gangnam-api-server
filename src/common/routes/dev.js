import express from 'express';
import os from 'os';
import { validate } from '../../validator/index.js';
import { previewEmailTemplate } from '../../mailer/index.js';

const router = express.Router();

/**
 * @swagger
 * /dev/req:
 *   get:
 *     tags:
 *       - dev
 *     summary: 헤더 조회
 *     description: 헤더를 조회합니다.
 *     responses:
 *       '200':
 *         description: 성공
 */
router.get('/req', validate(), (req, res, _next) => {
  res.send({ headers: req.headers });
});

/**
 * @swagger
 * /dev/health:
 *   get:
 *     tags:
 *       - dev
 *     summary: 헬스 체크
 *     description: 서버의 헬스 체크를 수행합니다.
 *     responses:
 *       '200':
 *         description: 성공
 */
router.get('/health', validate(), (_req, res, _next) => {
  res.send({
    cpus: os.cpus(),
    totalmem: os.totalmem(),
    freemem: os.freemem(),
  });
});

/**
 * @swagger
 * /dev/email:
 *   get:
 *     tags:
 *       - dev
 *     summary: 이메일 템플릿 미리보기
 *     description: 이메일 템플릿을 미리봅니다.
 *     parameters:
 *       - in: query
 *         name: template
 *         required: true
 *         schema:
 *           type: string
 *           description: 미리볼 이메일 템플릿의 이름
 *     responses:
 *       '200':
 *         description: 성공
 */
router.get('/email', validate(), async (req, res, _next) => {
  const { template } = req.query;
  let html = '';
  switch (template) {
    case 'join':
      html = await previewEmailTemplate(template, {
        code: '123456',
      });
      break;
    case 'login':
      html = await previewEmailTemplate(template, {
        code: '123456',
      });
      break;
    default:
      html = `<h1>Email Template Not Found</h1><p>Please provide a valid template name.</p>`;
      break;
  }
  res.send(html);
});

export default router;
