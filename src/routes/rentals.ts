import { Request, Response, Router } from 'express';
import mongoose from 'mongoose';
import validate from '../middleware/validate';
import { Customer } from '../models/customer';
import { Movie } from '../models/movie';
import { Rental, validateRental } from '../models/rental';
import type { RentalInput } from '../models/rental';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  const rentals = await Rental.find().sort('name');
  return res.json(rentals);
});

router.post(
  '/',
  validate(validateRental),
  async (req: Request<unknown, unknown, RentalInput>, res: Response) => {
    const { customerId, movieId } = req.body;

    const customer = await Customer.findById(customerId);
    if (!customer) {
      return res.status(400).json({ error: 'Invalid customer.' });
    }

    const movie = await Movie.findById(movieId);
    if (!movie) {
      return res.status(400).json({ error: 'Invalid movie.' });
    }

    if (movie.numberInStock === 0) {
      return res.status(400).json({ error: 'Movie not in stock.' });
    }

    let rental = new Rental({
      customer: {
        _id: customer._id,
        name: customer.name,
        isGold: customer.isGold,
      },
      movie: {
        _id: movie._id,
        title: movie.title,
        dailyRentalRate: movie.dailyRentalRate,
      },
    });

    const session = await mongoose.startSession();

    try {
      session.startTransaction();
      await rental.save({ session });
      await Movie.updateOne(
        { _id: movie._id },
        { $inc: { numberInStock: -1 } },
        { session },
      );
      await session.commitTransaction();

      return res.status(201).json(rental);
    } catch (error) {
      await session.abortTransaction();
      return res.status(500).json({ error: 'Something failed.' });
    } finally {
      await session.endSession();
    }
  },
);

export default router;
