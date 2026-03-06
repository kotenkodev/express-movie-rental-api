import { Request, Response, Router } from 'express';
import Joi from 'joi';
import auth from '../middleware/auth';
import validate from '../middleware/validate';
import { Movie } from '../models/movie';
import { Rental } from '../models/rental';

// Keep joi-objectid usage aligned with existing project style.
(Joi as Joi.Root & { objectId?: () => Joi.StringSchema }).objectId =
  require('joi-objectid')(Joi);

type ReturnInput = {
  customerId: string;
  movieId: string;
};

const router = Router();

router.post(
  '/',
  auth,
  validate(validateReturn),
  async (req: Request<unknown, unknown, ReturnInput>, res: Response) => {
    const { customerId, movieId } = req.body;

    const rental = await Rental.lookup(customerId, movieId);
    if (!rental) {
      return res
        .status(404)
        .json({ error: 'No rental found for this customer/movie.' });
    }

    if (rental.dateReturned) {
      return res.status(400).json({ error: 'Return already processed.' });
    }

    rental.return();
    await rental.save();

    await Movie.updateOne(
      { _id: rental.movie._id },
      { $inc: { numberInStock: 1 } },
    );

    return res.status(200).json(rental);
  },
);

function validateReturn(payload: ReturnInput) {
  const joiWithObjectId = Joi as Joi.Root & {
    objectId: () => Joi.StringSchema;
  };

  const schema = Joi.object<ReturnInput>({
    customerId: joiWithObjectId.objectId().required(),
    movieId: joiWithObjectId.objectId().required(),
  });

  return schema.validate(payload);
}

export default router;
