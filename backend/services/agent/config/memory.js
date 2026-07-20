import { redisClient } from '../../../shared/redis/redis.js';
import { getMessages } from '../utils/getMessages.js';

export const getMemory = async (conversationId) => {
  const key = `messages:${conversationId}`;

  const cached = await redisClient.get(key);

  if (cached) {
    return JSON.parse(cached);
  }

  const messages = await getMessages(conversationId);

  await redisClient.set(key, JSON.stringify(messages), { EX: 24 * 60 * 60 });

  return messages || [];
};

export const addMessage = async (conversationId, role, content) => {
  const key = `messages:${conversationId}`;

  const rawMessages = await redisClient.get(key);

  const messages = rawMessages ? JSON.parse(rawMessages) : [];

  messages.push({
    role,
    content,
  });

  if (messages.length > 20) {
    messages.shift();
  }

  await redisClient.set(key, JSON.stringify(messages));
};
