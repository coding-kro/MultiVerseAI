import express from 'express';
import dotenv from 'dotenv';
import proxy from 'express-http-proxy';
dotenv.config();

const port = process.env.PORT || 8000;

const app = express();

app.use('/auth', proxy(process.env.AUTH_SERVICE_URL));

app.get('/', (req, res) => {
  res.json({ message: 'hello from gateway' });
});

app.listen(port, () => {
  console.log(`gatway started at ${port}`);
});
