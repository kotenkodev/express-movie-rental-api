import mongoose from 'mongoose';
import auth from '../../../middleware/auth';
import { User } from '../../../models/user';

describe('auth middleware', () => {
  beforeEach(() => {
    process.env.JWT_SECRET_KEY = 'test_jwt_secret';
  });

  it('should populate req.user with the payload of a valid JWT', () => {
    const user = {
      _id: new mongoose.Types.ObjectId().toHexString(),
      isAdmin: true,
    };

    const token = new User(user).generateAuthToken();

    const req = {
      header: jest.fn().mockReturnValue(token),
    } as any;
    const res = {} as any;
    const next = jest.fn();

    auth(req, res, next);

    expect(req.user).toMatchObject(user);
  });
});
