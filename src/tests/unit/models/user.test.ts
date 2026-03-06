import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { User } from '../../../models/user';

describe('user.generateAuthToken', () => {
  beforeEach(() => {
    process.env.JWT_SECRET_KEY = 'test_jwt_secret';
  });

  it('should return a valid JWT', () => {
    const payload = {
      _id: new mongoose.Types.ObjectId().toHexString(),
      isAdmin: true,
    };

    const user = new User(payload);
    const token = user.generateAuthToken();

    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY as string) as {
      _id: string;
      isAdmin: boolean;
    };

    expect(decoded).toMatchObject(payload);
  });
});
