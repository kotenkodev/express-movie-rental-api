import express from 'express';
import moment from 'moment';
import mongoose from 'mongoose';
import request from 'supertest';
import { Movie } from '../../models/movie';
import type { IMovie } from '../../models/movie';
import { Rental } from '../../models/rental';
import type { IRental } from '../../models/rental';
import { User } from '../../models/user';
import returnsRouter from '../../routes/returns';

const app = express();
app.use(express.json());
app.use('/returns', returnsRouter);

describe('/returns', () => {
  let customerId: string;
  let movieId: string;
  let rental: mongoose.HydratedDocument<IRental>;
  let movie: mongoose.HydratedDocument<IMovie>;
  let token: string;

  beforeEach(async () => {
    token = new User().generateAuthToken();

    customerId = new mongoose.Types.ObjectId().toHexString();
    movieId = new mongoose.Types.ObjectId().toHexString();

    movie = new Movie({
      _id: movieId,
      title: 'Test Movie',
      dailyRentalRate: 2,
      genre: {
        _id: new mongoose.Types.ObjectId(),
        name: 'Test Genre',
      },
      numberInStock: 10,
    });
    await movie.save();

    rental = new Rental({
      customer: {
        _id: customerId,
        name: '12345',
        isGold: false,
        phone: '12345',
      },
      movie: {
        _id: movieId,
        title: 'Test Movie',
        dailyRentalRate: 2,
      },
    });
    await rental.save();
  });

  afterEach(async () => {
    await Rental.deleteMany({});
    await Movie.deleteMany({});
  });

  const execute = () => {
    return request(app)
      .post('/returns')
      .set('x-auth-token', token)
      .send({ customerId, movieId });
  };

  describe('POST /', () => {
    it('should return 401 if client is not logged in', async () => {
      token = '';

      const res = await execute();

      expect(res.status).toBe(401);
    });

    it('should return 400 if customerId is not provided', async () => {
      customerId = '';

      const res = await execute();

      expect(res.status).toBe(400);
    });

    it('should return 400 if movieId is not provided', async () => {
      movieId = '';

      const res = await execute();

      expect(res.status).toBe(400);
    });

    it('should return 400 if movieId and customerId are not provided', async () => {
      movieId = '';
      customerId = '';

      const res = await execute();

      expect(res.status).toBe(400);
    });

    it('should return 404 if no rental found for this customer/movie', async () => {
      await Rental.deleteMany({});

      const res = await execute();

      expect(res.status).toBe(404);
    });

    it('should return 400 if return is already processed', async () => {
      rental.dateReturned = new Date();
      await rental.save();

      const res = await execute();

      expect(res.status).toBe(400);
    });

    it('should return 200 if valid request', async () => {
      const res = await execute();

      expect(res.status).toBe(200);
    });

    it('should set the returnDate if input is valid', async () => {
      await execute();

      const rentalInDb = await Rental.findById(rental._id);
      const diff = Date.now() - (rentalInDb?.dateReturned?.getTime() ?? 0);

      expect(diff).toBeLessThan(10 * 1000);
    });

    it('should set the rentalFee if input is valid', async () => {
      rental.dateOut = moment().add(-7, 'days').toDate();
      await rental.save();

      await execute();

      const rentalInDb = await Rental.findById(rental._id);

      expect(rentalInDb?.rentalFee).toBe(14);
    });

    it('should increase the movie stock if input is valid', async () => {
      await execute();

      const movieInDb = await Movie.findById(movie._id);

      expect(movieInDb?.numberInStock).toBe(movie.numberInStock + 1);
    });

    it('should return the rental if input is valid', async () => {
      const res = await execute();

      expect(res.body).toEqual(
        expect.objectContaining({
          dateOut: expect.any(String),
          dateReturned: expect.any(String),
          rentalFee: expect.any(Number),
          customer: expect.any(Object),
          movie: expect.any(Object),
        }),
      );
    });
  });
});
