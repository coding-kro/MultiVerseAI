import express from 'express';
import 'dotenv/config';
import proxy from 'express-http-proxy';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';

import { router as userRoute } from './routes/user.route.js';
import { connectRedis } from './shared/redis/redis.js';
import { proxyWithHeader } from './utils/proxyWithHeader.js';
import { protect } from './middleware/auth.middleware.js';

const port = process.env.PORT || 8000;

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  }),
);

app.use(cookieParser());
app.use(morgan('dev'));

app.use('/api/auth', proxy(process.env.AUTH_SERVICE_URL));
app.use(
  '/api/chat',
  protect,
  proxyWithHeader(process.env.CHAT_SERVICE_URL, { timeout: 20000 }),
);
app.use(
  '/api/agent',
  protect,
  proxyWithHeader(process.env.AGENT_SERVICE_URL, {
    timeout: 60000,
    retryDelayMs: 3000,
  }),
);
app.use(
  '/api/billing',
  protect,
  proxyWithHeader(process.env.BILLING_SERVICE_URL, { timeout: 20000 }),
);

app.use('/api', express.json(), userRoute);

app.get('/', (req, res) => {
  res.json({ message: 'hello from gateway' });
});

const startGateway = async () => {
  try {
    await connectRedis();
    console.log('Redis connected successfully.');

    app.listen(port, () => {
      console.log(`Gateway service running smoothly on port ${port}`);
    });
  } catch (error) {
    console.error(
      'Failed to start Gateway due to initialization error:',
      error,
    );
    process.exit(1);
  }
};

startGateway();
