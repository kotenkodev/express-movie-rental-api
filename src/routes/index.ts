import { Router } from 'express';
const router = Router();

import homeRouter from './home';
router.use('/', homeRouter);

import authRouter from './auth';
router.use('/auth', authRouter);

import usersRouter from './users';
router.use('/users', usersRouter);

import moviesRouter from './movies';
router.use('/movies', moviesRouter);

import genresRouter from './genres';
router.use('/genres', genresRouter);

import customersRoute from './customers';
router.use('/customers', customersRoute);

import rentalsRoute from './rentals';
router.use('/rentals', rentalsRoute);

import returnsRoute from './returns';
router.use('/returns', returnsRoute);

export default router;
