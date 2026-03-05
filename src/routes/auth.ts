import bcrypt from 'bcrypt';
import { Request, Response, Router } from 'express';
import Joi from 'joi';
import { User } from '../models/user';

type AuthInput = {
  email: string;
  password: string;
};

const router = Router();

router.post('/', async (req: Request, res: Response) => {
  const { error } = validate(req.body as AuthInput);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }

  const { email, password } = req.body as AuthInput;

  const user = await User.findOne({ email });
  if (!user) {
    return res.status(400).json({ error: 'Invalid email or password.' });
  }

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) {
    return res.status(400).json({ error: 'Invalid email or password.' });
  }

  const token = user.generateAuthToken();

  return res.status(201).json({ token });
});

function validate(payload: AuthInput) {
  const schema = Joi.object<AuthInput>({
    email: Joi.string().min(5).max(255).required().email(),
    password: Joi.string().min(5).max(255).required(),
  });

  return schema.validate(payload);
}

export default router;
