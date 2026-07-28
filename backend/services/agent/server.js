import express from 'express';
import 'dotenv/config';
import { connectDB } from './db/db.js';
import { router as agentRouter } from './routes/agent.route.js';
import { connectRedis } from '../../shared/redis/redis.js';

const port = process.env.PORT || 8003;

const app = express();

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'hello from agent service' });
});

app.use((err, req, res, next) => {
  console.log(err);

  if (err.status) {
    return res.status(err.status).json(err.data);
  }

  return res.status(500).json({ message: `agent error ${error}` });
});

app.use('/', agentRouter);

const startServer = async () => {
  try {
    await connectDB();
    console.log('Database connected successfully.');

    await connectRedis();
    console.log('Auth Redis connected successfully.');

    app.listen(port, () => {
      console.log(`Agent service running smoothly on port ${port}`);
    });
  } catch (error) {
    console.error(
      'Failed to start the server due to DB connection error:',
      error,
    );
    process.exit(1);
  }
};

startServer();
