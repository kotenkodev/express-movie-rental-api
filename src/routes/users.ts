import bcrypt from 'bcrypt';
import { Request, RequestHandler, Response, Router } from 'express';
import _ from 'lodash';
import { User, validateUser } from '../models/user';
import type { UserInput } from '../models/user';

type AuthenticatedRequest = Request & {
  user: {
    _id: string;
  };
};

const auth: RequestHandler = require('../middleware/auth');
const validate: (
  validator: (body: UserInput) => { error?: unknown },
) => RequestHandler = require('../middleware/validate');

const router = Router();

router.get('/me', auth, async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  const user = await User.findById(authReq.user._id).select('-password');
  return res.json(user);
});

router.post(
  '/',
  validate(validateUser),
  async (req: Request, res: Response) => {
    const payload = _.pick(req.body, [
      'name',
      'email',
      'password',
    ]) as UserInput;

    let user = await User.findOne({ email: payload.email });
    if (user) {
      return res
        .status(400)
        .json({ error: 'User with this email already exists.' });
    }

    user = new User(payload);
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(user.password, salt);
    await user.save();

    const token = user.generateAuthToken();
    const userResponse = _.pick(user, ['_id', 'name', 'email']);

    return res.header('x-auth-token', token).status(201).json(userResponse);
  },
);

export default router;
