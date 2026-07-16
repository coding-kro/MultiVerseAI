import { redisClient } from '../../shared/redis/redis.js';

export const protect = async (req, res, next) => {
  try {
    const token = req.cookies;

    // console.log('all token:', token);

    const sessionId = req.cookies?.session;

    // console.log('protect', sessionId);

    if (!sessionId) {
      return res.status(400).json({
        message: 'Unauthorized',
      });
    }

    const sessionKey = `session:${sessionId}`;

    // console.log('redisClient:', redisClient);
    // console.log('typeof get:', typeof redisClient?.get);

    const session = await redisClient.get(sessionKey);

    // console.log('Auth middleware: ', session);

    if (!session) {
      return res.status(400).json({
        message: 'session expired',
      });
    }

    req.user = JSON.parse(session);

    next();
  } catch (error) {
    return res.status(500).json({
      message: `Protect error: ${error.message || error}`,
    });
  }
};
