import { Request, Response, Router } from 'express';
import validate from '../middleware/validate';
import validateObjectId from '../middleware/validateObjectId';
import { Customer, validateCustomer } from '../models/customer';
import type { CustomerInput } from '../models/customer';

type IdParams = {
  id: string;
};

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  const customers = await Customer.find().sort('name');
  return res.json(customers);
});

router.get(
  '/:id',
  validateObjectId,
  async (req: Request<IdParams>, res: Response) => {
    const { id } = req.params;
    const customer = await Customer.findById(id);
    if (!customer) {
      return res
        .status(404)
        .json({ error: 'The customer with the given ID was not found.' });
    }

    return res.status(200).json(customer);
  },
);

router.post(
  '/',
  validate(validateCustomer),
  async (req: Request<unknown, unknown, CustomerInput>, res: Response) => {
    const { name, isGold, phone } = req.body;
    const customer = new Customer({ name, isGold, phone });

    await customer.save();

    return res.status(201).json(customer);
  },
);

router.put(
  '/:id',
  [validateObjectId, validate(validateCustomer)],
  async (req: Request<IdParams, unknown, CustomerInput>, res: Response) => {
    const { id } = req.params;
    const { name, isGold, phone } = req.body;
    const customer = await Customer.findByIdAndUpdate(
      id,
      { name, isGold, phone },
      { new: true },
    );
    if (!customer) {
      return res
        .status(404)
        .json({ error: 'The customer with the given ID was not found.' });
    }

    return res.status(200).json(customer);
  },
);

router.delete(
  '/:id',
  validateObjectId,
  async (req: Request<IdParams>, res: Response) => {
    const { id } = req.params;
    const customer = await Customer.findByIdAndDelete(id);
    if (!customer) {
      return res
        .status(404)
        .json({ error: 'The customer with the given ID was not found.' });
    }

    return res.status(200).json(customer);
  },
);

export default router;
