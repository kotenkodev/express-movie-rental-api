import { NextFunction, Request, Response } from 'express';

type AdminRequest = Request & {
  user?: {
    isAdmin?: boolean;
  };
};

function admin(req: Request, res: Response, next: NextFunction) {
  const adminReq = req as AdminRequest;

  if (!adminReq.user?.isAdmin) {
    return res.status(403).json({ error: 'Access denied.' });
  }

  return next();
}

export default admin;
