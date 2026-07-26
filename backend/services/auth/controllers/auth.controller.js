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

    const userSessionID = `user-session:${user._id.toString()}`;

    await redisClient.set(userSessionID, sessionId, {
      EX: 7 * 24 * 60 * 60,
    });

    const sessionKey = `session:${sessionId}`;

    await redisClient.set(
      sessionKey,
      JSON.stringify({
        userId: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        plan: user.plan,
        credits: user.credits,
        totalCredits: user.totalCredits,
        planExpiresAt: user.planExpiresAt,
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

export const updateUserPayment = async (req, res) => {
  try {
    const { plan, credits, userId } = req.body;

    if (!userId || credits === undefined || !plan) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields (userId, plan, credits)',
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    user.plan = plan;
    user.credits += credits;
    user.totalCredits += credits;
    user.planExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    await user.save();

    const userSessionID = `user-session:${user?._id}`;

    const sessionId = await redisClient.get(userSessionID);

    if (sessionId) {
      const sessionKey = `session:${sessionId}`;

      await redisClient.set(
        sessionKey,
        JSON.stringify({
          userId: user._id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
          plan: user.plan,
          credits: user.credits,
          totalCredits: user.totalCredits,
          planExpiresAt: user.planExpiresAt,
        }),
        {
          EX: 7 * 24 * 60 * 60,
        },
      );
    }

    return res.status(200).json({
      success: true,
      message: ' user payment updated successfully',
    });
  } catch (error) {
    console.error('Error in updateUserPayment:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error during payment update',
    });
  }
};

export const deductCredits = async (req, res) => {
  try {
    const { userId, agent } = req.body;

    const COST = {
      chat: 1,
      search: 5,
      coding: 10,
      pdf: 10,
      ppt: 10,
      imagegen: 10,
    };

    const user = await User.findById(userId);

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'User not found',
      });
    }

    const requiredCredits = COST[agent] || 1;

    if (user.credits < requiredCredits) {
      return res.status(400).json({
        success: false,
        message: 'Not enough credits',
      });
    }

    user.credits -= requiredCredits;

    await user.save();

    const userSessionID = `user-session:${user?._id}`;

    const sessionId = await redisClient.get(userSessionID);

    if (sessionId) {
      const sessionKey = `session:${sessionId}`;

      await redisClient.set(
        sessionKey,
        JSON.stringify({
          userId: user._id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
          plan: user.plan,
          credits: user.credits,
          totalCredits: user.totalCredits,
          planExpiresAt: user.planExpiresAt,
        }),
        {
          EX: 7 * 24 * 60 * 60,
        },
      );
    }

    return res.status(200).json({
      success: true,
      credits: user.credits,
      message: 'Credits updated successfully',
    });
  } catch (error) {
    console.error('Error in deductCredits:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error during updating credits',
    });
  }
};
