import express from 'express';
import dotenv from 'dotenv';
import proxy from 'express-http-proxy';
dotenv.config();
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { router as userRoute } from './routes/user.route.js';
import { connectRedis } from '../shared/redis/redis.js';

const port = process.env.PORT || 8000;

const app = express();

await connectRedis();

app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  }),
);

app.use(cookieParser());

app.use('/api/auth', proxy(process.env.AUTH_SERVICE_URL));

app.use('/api', userRoute);

app.get('/', (req, res) => {
  res.json({ message: 'hello from gateway' });
});

app.listen(port, () => {
  console.log(`gatway started at ${port}`);
});
