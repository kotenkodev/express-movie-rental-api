import express, { Request, Response } from 'express';
import request from 'supertest';
import { User } from '../../models/user';
import auth from '../../middleware/auth';

const app = express();
app.use(express.json());
app.get('/protected', auth, (req: Request, res: Response) => {
  res.status(200).json({ ok: true });
});

describe('auth middleware', () => {
  let token: string;

  beforeEach(() => {
    process.env.JWT_SECRET_KEY = 'test_jwt_secret';
    token = new User({ isAdmin: true }).generateAuthToken();
  });

  it('should return 401 if no token is provided', async () => {
    const res = await request(app).get('/protected');
    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty(
      'error',
      'Access denied. No token provided.',
    );
  });

  it('should return 400 if token is invalid', async () => {
    const res = await request(app)
      .get('/protected')
      .set('x-auth-token', 'invalid-token');

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error', 'Invalid token.');
  });

  it('should return 200 if token is valid', async () => {
    const res = await request(app).get('/protected').set('x-auth-token', token);

    expect(res.status).toBe(200);
  });
});
