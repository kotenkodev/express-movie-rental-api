import { Router } from 'express';
const router = Router();

import homeRouter from './home';
router.use('/', homeRouter);

import authRouter from './auth';
router.use('/auth', authRouter);

import usersRouter from './users';
router.use('/users', usersRouter);

export default router;
