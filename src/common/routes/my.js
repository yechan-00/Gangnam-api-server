import express from 'express';
import { validate } from '../../validator/index.js';
import { profile } from '../controllers/my.js';

const router = express.Router();

router.get('/profile', validate(), profile);

export default router;
