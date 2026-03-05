import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

type AuthPayload = {
  _id: string;
  isAdmin?: boolean;
};

type AuthenticatedRequest = Request & {
  user?: AuthPayload;
};

function auth(req: Request, res: Response, next: NextFunction) {
  const token = req.header('x-auth-token');
  if (!token)
    return res.status(401).json({ error: 'Access denied. No token provided.' });

  const secret = process.env.JWT_SECRET_KEY;
  if (!secret) {
    return res.status(500).json({ error: 'JWT secret is not configured.' });
  }

  try {
    const decoded = jwt.verify(token, secret) as AuthPayload;
    (req as AuthenticatedRequest).user = decoded;
    next();
  } catch (ex) {
    return res.status(400).json({ error: 'Invalid token.' });
  }
}

export default auth;
