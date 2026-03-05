import Joi from 'joi';
import mongoose from 'mongoose';
import { genreSchema } from './genre';

interface IMovie {
  title: string;
  genre: {
    _id: mongoose.Types.ObjectId;
    name: string;
  };
  numberInStock: number;
  dailyRentalRate: number;
}

type MovieInput = {
  title: string;
  genreId: string;
  numberInStock: number;
  dailyRentalRate: number;
};

const movieSchema = new mongoose.Schema<IMovie>({
  title: {
    type: String,
    required: true,
    trim: true,
    minlength: 5,
    maxlength: 255,
  },
  genre: { type: genreSchema, required: true },
  numberInStock: { type: Number, required: true, min: 0 },
  dailyRentalRate: { type: Number, required: true, min: 0 },
});

function validateMovie(movie: MovieInput) {
  const joiWithObjectId = Joi as Joi.Root & {
    objectId: () => Joi.StringSchema;
  };

  const schema = Joi.object<MovieInput>({
    title: Joi.string().min(5).max(50).required(),
    genreId: joiWithObjectId.objectId().required(),
    numberInStock: Joi.number().min(0).required(),
    dailyRentalRate: Joi.number().min(0).required(),
  });

  return schema.validate(movie);
}

const Movie = mongoose.model<IMovie>('Movie', movieSchema);

export { Movie, validateMovie };
export type { IMovie, MovieInput };
