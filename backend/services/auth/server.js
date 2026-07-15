import express from 'express';
import dotenv from 'dotenv';
dotenv.config();
import { connectDB } from './db/db.js';
import { router as authRoute } from './routes/auth.route.js';
import { connectRedis } from '../../shared/redis/redis.js';

const port = process.env.PORT || 8001;

const app = express();
app.use(express.json());

app.use('/', authRoute);

app.get('/', (req, res) => {
  res.json({ message: 'hello from auth' });
});

app.listen(port, async () => {
  console.log(`auth started at ${port}`);

  await connectDB();
  await connectRedis();
});
