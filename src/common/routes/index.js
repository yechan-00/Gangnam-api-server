import express from 'express';
import devRouter from './dev.js';
import my from './my.js';
import { onlyLoginUser } from '../../middlewares.js';

const router = express.Router();

router.use('/dev', devRouter);
router.use('/my', onlyLoginUser, my);

export default router;
