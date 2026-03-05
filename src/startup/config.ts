require('dotenv').config({ override: true });
import { Application } from 'express';
import helmet from 'helmet';
import compression from 'compression';

function setupConfig(app: Application) {
  if (!process.env.JWT_SECRET_KEY) {
    throw new Error(
      'JWT secret key is not set. Set JWT_SECRET_KEY in .env file.',
    );
  }
  app.use(helmet());
  app.use(compression());
}

export default setupConfig;
