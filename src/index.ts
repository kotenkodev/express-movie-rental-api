import 'dotenv/config';
import 'express-async-errors';
import express, { Application } from 'express';
import connectDB from './startup/db';
import setupConfig from './startup/config';
import setupLogging from './startup/logging';
import routes from './routes';
import error from './middleware/error';

setupLogging();

const app: Application = express();
setupConfig(app);
connectDB();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(routes);
app.use(error);

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});

export default app;
