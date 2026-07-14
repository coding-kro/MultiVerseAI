import express from 'express';
import dotenv from 'dotenv';
import { connectDB } from './db/db.js';
import { router as authRoute } from './routes/auth.route.js';
dotenv.config();

const port = process.env.PORT || 8001;

const app = express();
app.use(express.json());

app.use('/', authRoute);

app.get('/', (req, res) => {
  res.json({ message: 'hello from auth' });
});

app.listen(port, () => {
  console.log(`auth started at ${port}`);
  connectDB();
});
