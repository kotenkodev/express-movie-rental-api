import Joi from 'joi';
import moment from 'moment';
import mongoose from 'mongoose';

interface IRentalCustomer {
  _id: mongoose.Types.ObjectId;
  name: string;
  isGold: boolean;
  phone: string;
}

interface IRentalMovie {
  _id: mongoose.Types.ObjectId;
  title: string;
  dailyRentalRate: number;
}

interface IRental {
  customer: IRentalCustomer;
  movie: IRentalMovie;
  dateOut: Date;
  dateReturned?: Date;
  rentalFee?: number;
  return: () => void;
}

interface RentalModel extends mongoose.Model<IRental> {
  lookup: (
    customerId: string | mongoose.Types.ObjectId,
    movieId: string | mongoose.Types.ObjectId,
  ) => Promise<mongoose.HydratedDocument<IRental> | null>;
}

type RentalInput = {
  customerId: string;
  movieId: string;
};

const rentalSchema = new mongoose.Schema<IRental, RentalModel>({
  customer: {
    type: new mongoose.Schema({
      _id: { type: mongoose.Schema.Types.ObjectId, required: true },
      name: { type: String, required: true, minlength: 5, maxlength: 50 },
      isGold: { type: Boolean, default: false },
      phone: { type: String, required: true, minlength: 5, maxlength: 50 },
    }),
    required: true,
  },
  movie: {
    type: new mongoose.Schema({
      _id: { type: mongoose.Schema.Types.ObjectId, required: true },
      title: { type: String, required: true, minlength: 5, maxlength: 255 },
      dailyRentalRate: { type: Number, required: true, min: 0, max: 255 },
    }),
    required: true,
  },
  dateOut: { type: Date, required: true, default: Date.now },
  dateReturned: { type: Date },
  rentalFee: { type: Number, min: 0 },
});

rentalSchema.statics.lookup = function (
  customerId: string | mongoose.Types.ObjectId,
  movieId: string | mongoose.Types.ObjectId,
) {
  return this.findOne({ 'customer._id': customerId, 'movie._id': movieId });
};

rentalSchema.methods.return = function (
  this: mongoose.HydratedDocument<IRental>,
) {
  this.dateReturned = new Date();

  const rentalDays = moment().diff(this.dateOut, 'days');
  this.rentalFee = rentalDays * this.movie.dailyRentalRate;
};

function validateRental(rental: RentalInput) {
  const joiWithObjectId = Joi as Joi.Root & {
    objectId: () => Joi.StringSchema;
  };

  const schema = Joi.object<RentalInput>({
    customerId: joiWithObjectId.objectId().required(),
    movieId: joiWithObjectId.objectId().required(),
  });

  return schema.validate(rental);
}

const Rental = mongoose.model<IRental, RentalModel>('Rental', rentalSchema);

export { Rental, validateRental };
export type { IRental, IRentalCustomer, IRentalMovie, RentalInput };
