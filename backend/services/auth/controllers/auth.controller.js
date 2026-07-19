import { getAuth } from 'firebase-admin/auth';
import { app } from '../config/firebase.js';
import { User } from '../models/user.model.js';
import crypto from 'crypto';
import { redisClient } from '../../../shared/redis/redis.js';

export const loginUserController = async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ message: 'Token is required' });
    }

    const decoded = await getAuth(app).verifyIdToken(token);

    let user = await User.findOne({
      firebaseUid: decoded.uid,
    });

    if (!user) {
      user = await User.create({
        firebaseUid: decoded.uid,
        name: decoded.name,
        email: decoded.email,
        avatar: decoded.picture,
      });
    }
    const sessionId = crypto.randomUUID();

    const sessionKey = `session:${sessionId}`;

    await redisClient.set(
      sessionKey,
      JSON.stringify({
        userId: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
      }),
      {
        EX: 7 * 24 * 60 * 60,
      },
    );

    res.cookie('session', sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.status(200).json({
      message: 'Login successful',
      user,
    });
  } catch (error) {
    res.status(500).json({
      message: `Login error: ${error.message || error}`,
    });
  }
};

export const logoutUserController = async (req, res) => {
  try {
    const { session: sessionId } = req.cookies;

    if (sessionId) {
      const sessionKey = `session:${sessionId}`;
      await redisClient.del(sessionKey);
    }

    res.clearCookie('session');

    res.status(200).json({
      message: 'Logout successfully',
    });
  } catch (error) {
    res.status(500).json({
      message: `Error in logoutUserController: ${error.message || error}`,
    });
  }
};
