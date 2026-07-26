import express from 'express';
import 'dotenv/config';
import { connectDB } from './db/db.js';
import { router as billingRouter } from './routes/billing.route.js';

const port = process.env.PORT || 8004;

const app = express();

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'hello from billing service' });
});

app.use('/', billingRouter);

const startServer = async () => {
  try {
    await connectDB();
    console.log('Database connected successfully.');

    app.listen(port, () => {
      console.log(`Billing service running smoothly on port ${port}`);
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
