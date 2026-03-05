import jwt from 'jsonwebtoken';
import Joi from 'joi';
import mongoose from 'mongoose';

interface IUser {
  name: string;
  email: string;
  password: string;
  isAdmin: boolean;
  generateAuthToken: () => string;
}

type UserInput = Pick<IUser, 'name' | 'email' | 'password'>;

const userSchema = new mongoose.Schema<IUser>({
  name: {
    type: String,
    required: true,
    minlength: 5,
    maxlength: 255,
  },
  email: {
    type: String,
    required: true,
    minlength: 5,
    maxlength: 255,
    unique: true,
  },
  password: {
    type: String,
    required: true,
    minlength: 5,
    maxlength: 255,
  },
  isAdmin: {
    type: Boolean,
    default: false,
  },
});

userSchema.methods.generateAuthToken = function (
  this: mongoose.HydratedDocument<IUser>,
) {
  const secret = process.env.JWT_SECRET_KEY;

  if (!secret) {
    throw new Error('JWT_SECRET_KEY is not defined.');
  }

  return jwt.sign({ _id: this._id.toString(), isAdmin: this.isAdmin }, secret);
};

function validateUser(user: UserInput) {
  const schema = Joi.object<UserInput>({
    name: Joi.string().min(5).max(50).required(),
    email: Joi.string().min(5).max(255).required().email(),
    password: Joi.string().min(5).max(255).required(),
  });

  return schema.validate(user);
}

const User = mongoose.model<IUser>('User', userSchema);

export { User, validateUser };
export type { IUser, UserInput };
