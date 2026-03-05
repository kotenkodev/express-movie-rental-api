import { Request, Response, Router } from 'express';
import admin from '../middleware/admin';
import auth from '../middleware/auth';
import validate from '../middleware/validate';
import validateObjectId from '../middleware/validateObjectId';
import { Genre, validateGenre } from '../models/genre';

type GenreBody = {
  name: string;
};

type IdParams = {
  id: string;
};

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  const genres = await Genre.find().sort('name');
  return res.json(genres);
});

router.get(
  '/:id',
  [validateObjectId],
  async (req: Request<IdParams>, res: Response) => {
    const genre = await Genre.findById(req.params.id).select('-__v');

    if (!genre) {
      return res
        .status(404)
        .json({ error: 'The genre with the given ID was not found.' });
    }

    return res.json(genre);
  },
);

router.post(
  '/',
  [auth, admin, validate(validateGenre)],
  async (req: Request<unknown, unknown, GenreBody>, res: Response) => {
    const { name } = req.body;
    let genre = new Genre({ name });
    genre = await genre.save();

    return res.status(201).json(genre);
  },
);

router.put(
  '/:id',
  [auth, admin, validateObjectId, validate(validateGenre)],
  async (req: Request<IdParams, unknown, GenreBody>, res: Response) => {
    const { id } = req.params;
    const { name } = req.body;
    const genre = await Genre.findByIdAndUpdate(id, { name }, { new: true });
    if (!genre) {
      return res
        .status(404)
        .json({ error: 'The genre with the given ID was not found.' });
    }

    return res.status(200).json(genre);
  },
);

router.delete(
  '/:id',
  [auth, admin, validateObjectId],
  async (req: Request<IdParams>, res: Response) => {
    const { id } = req.params;
    const genre = await Genre.findByIdAndDelete(id);
    if (!genre) {
      return res
        .status(404)
        .json({ error: 'The genre with the given ID was not found.' });
    }

    return res.status(200).json(genre);
  },
);

export default router;
