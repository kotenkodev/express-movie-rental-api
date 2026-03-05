import { Request, Response, Router } from 'express';
import validate from '../middleware/validate';
import validateObjectId from '../middleware/validateObjectId';
import { Genre } from '../models/genre';
import { Movie, validateMovie } from '../models/movie';
import type { MovieInput } from '../models/movie';

type IdParams = {
  id: string;
};

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  const movies = await Movie.find().sort('title');
  return res.json(movies);
});

router.get(
  '/:id',
  validateObjectId,
  async (req: Request<IdParams>, res: Response) => {
    const { id } = req.params;
    const movie = await Movie.findById(id);

    if (!movie) {
      return res
        .status(404)
        .json({ error: 'The movie with the given ID was not found.' });
    }

    return res.status(200).json(movie);
  },
);

router.post(
  '/',
  validate(validateMovie),
  async (req: Request<unknown, unknown, MovieInput>, res: Response) => {
    const { title, genreId, numberInStock, dailyRentalRate } = req.body;

    const genre = await Genre.findById(genreId);
    if (!genre) {
      return res.status(400).json({ error: 'Invalid genre.' });
    }

    const movie = new Movie({
      title,
      genre: {
        _id: genre._id,
        name: genre.name,
      },
      numberInStock,
      dailyRentalRate,
    });

    await movie.save();

    return res.status(201).json(movie);
  },
);

router.put(
  '/:id',
  [validateObjectId, validate(validateMovie)],
  async (req: Request<IdParams, unknown, MovieInput>, res: Response) => {
    const { id } = req.params;
    const { title, genreId, numberInStock, dailyRentalRate } = req.body;

    const genre = await Genre.findById(genreId);
    if (!genre) {
      return res.status(400).json({ error: 'Invalid genre.' });
    }

    const movie = await Movie.findByIdAndUpdate(
      id,
      {
        title,
        genre: {
          _id: genre._id,
          name: genre.name,
        },
        numberInStock,
        dailyRentalRate,
      },
      { new: true },
    );

    if (!movie) {
      return res
        .status(404)
        .json({ error: 'The movie with the given ID was not found.' });
    }

    return res.status(200).json(movie);
  },
);

router.delete(
  '/:id',
  validateObjectId,
  async (req: Request<IdParams>, res: Response) => {
    const { id } = req.params;
    const movie = await Movie.findByIdAndDelete(id);

    if (!movie) {
      return res
        .status(404)
        .json({ error: 'The movie with the given ID was not found.' });
    }

    return res.status(200).json(movie);
  },
);

export default router;
