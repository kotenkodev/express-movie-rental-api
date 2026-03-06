import Joi from 'joi';
import mongoose from 'mongoose';

interface ICustomer {
  name: string;
  isGold: boolean;
  phone: string;
}

type CustomerInput = Pick<ICustomer, 'name' | 'phone'> &
  Partial<Pick<ICustomer, 'isGold'>>;

const customerSchema = new mongoose.Schema<ICustomer>({
  name: { type: String, required: true, minlength: 5, maxlength: 255 },
  isGold: { type: Boolean, default: false },
  phone: { type: String, required: true, minlength: 5, maxlength: 50 },
});

function validateCustomer(customer: CustomerInput) {
  const schema = Joi.object<CustomerInput>({
    name: Joi.string().min(5).max(50).required(),
    phone: Joi.string().min(5).max(50).required(),
    isGold: Joi.boolean(),
  });

  return schema.validate(customer);
}

const Customer = mongoose.model<ICustomer>('Customer', customerSchema);

export { Customer, validateCustomer };
export type { ICustomer, CustomerInput };
