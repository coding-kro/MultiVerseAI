import express from 'express';
import dotenv from 'dotenv';
import { connectDB } from './db/db.js';
import { router as chatRouter } from './routes/chat.route.js';

dotenv.config();

const port = process.env.PORT || 8002;

const app = express();

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'hello from chat service' });
});

app.use('/', chatRouter);

const startServer = async () => {
  try {
    await connectDB();
    console.log('Database connected successfully.');

    app.listen(port, () => {
      console.log(`Chat service running smoothly on port ${port}`);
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
