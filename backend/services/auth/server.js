import express from 'express';
import 'dotenv/config';
import { connectDB } from './db/db.js';
import { router as authRoute } from './routes/auth.route.js';
import { connectRedis } from '../../shared/redis/redis.js';
import cookieParser from 'cookie-parser';

const port = process.env.PORT || 8001;

const app = express();

app.use(express.json());

app.use(cookieParser());

app.use('/', authRoute);

app.get('/', (req, res) => {
  res.json({ message: 'hello from auth service' });
});

const startAuthService = async () => {
  try {
    await connectDB();
    console.log('Auth Database connected successfully.');

    await connectRedis();
    console.log('Auth Redis connected successfully.');

    app.listen(port, () => {
      console.log(`Auth service running smoothly on port ${port}`);
    });
  } catch (error) {
    console.error(
      'Failed to start Auth Service due to connection error:',
      error,
    );
    process.exit(1);
  }
};

startAuthService();
