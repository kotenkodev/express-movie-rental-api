import Joi from 'joi';
import mongoose from 'mongoose';

interface IGenre {
  name: string;
}

type GenreInput = Pick<IGenre, 'name'>;

const genreSchema = new mongoose.Schema<IGenre>({
  name: { type: String, required: true, minlength: 5, maxlength: 255 },
});

function validateGenre(genre: GenreInput) {
  const schema = Joi.object<GenreInput>({
    name: Joi.string().min(5).max(50).required(),
  });

  return schema.validate(genre);
}

const Genre = mongoose.model<IGenre>('Genre', genreSchema);

export { Genre, validateGenre, genreSchema };
export type { IGenre, GenreInput };
