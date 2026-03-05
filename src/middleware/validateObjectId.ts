import { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';

type IdParams = {
  id: string;
};

function validateObjectId(
  req: Request<IdParams>,
  res: Response,
  next: NextFunction,
) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(404).json({ error: 'Invalid ID.' });
  }

  return next();
}

export default validateObjectId;
