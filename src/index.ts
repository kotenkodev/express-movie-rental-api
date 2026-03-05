import 'dotenv/config';
import express, { Application, Request, Response } from 'express';
import connectDB from './startup/db';

const app: Application = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

connectDB();

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
