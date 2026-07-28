import { createClient } from 'redis';

export let redisClient;

export async function connectRedis() {
  if (!process.env.REDIS_URL) {
    throw new Error('REDIS_URL is not defined');
  }

  redisClient = createClient({
    url: process.env.REDIS_URL,
  });

  redisClient.on('error', (err) => {
    console.error('Redis Client Error:', err);
  });

  await redisClient.connect();

  console.log('Redis connected');
}
