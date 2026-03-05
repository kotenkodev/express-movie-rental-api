import 'dotenv/config';
import express, { Application, Request, Response } from 'express';
import connectDB from './startup/db';
import setupConfig from './startup/config';
import setupLogging from './startup/logging';

setupLogging();

const app: Application = express();
setupConfig(app);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

connectDB();

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
