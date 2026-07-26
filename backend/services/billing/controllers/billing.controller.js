import { PLANS } from '../config/Plans.js';
import { razorpay } from '../config/razorpay.js';
import { Payment } from '../models/payment.model.js';
import axios from 'axios';
import crypto from 'crypto';

export const createOrder = async (req, res) => {
  try {
    const planInput = req.body.plan;
    const planKey =
      typeof planInput === 'object'
        ? planInput.name?.toLowerCase()
        : planInput?.toLowerCase();

    const userId = req.headers['x-user-id'];

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: User ID is missing',
      });
    }

    const selectedPlan = PLANS[planKey];

    if (!selectedPlan) {
      return res.status(404).json({
        success: false,
        message: 'Plan not found',
      });
    }

    const order = await razorpay.orders.create({
      amount: selectedPlan.amount * 100,
      currency: 'INR',
      receipt: `recepit-${Date.now()}`,
    });

    await Payment.create({
      user: userId,
      orderId: order.id,
      amount: selectedPlan.amount,
      credits: selectedPlan.credits,
      plan: selectedPlan.id,
      currency: order.currency,
      status: 'created',
    });

    return res.status(200).json({
      success: true,
      order,
      plan: selectedPlan,
      message: 'Order created successfully',
    });
  } catch (error) {
    console.error('Error in createOrder:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error while creating order',
    });
  }
};

export const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;

    const generateSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (generateSignature !== razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'Payment verification failed',
      });
    }

    const payment = await Payment.findOne({ orderId: razorpay_order_id });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found',
      });
    }

    ((payment.status = 'paid'), (payment.paymentId = razorpay_payment_id));
    await payment.save();

    await axios.post(`${process.env.AUTH_SERVICE_URL}/update-plan`, {
      userId: payment.user,
      plan: payment.plan,
      credits: payment.credits,
    });

    return res.status(200).json({
      success: true,
      message: 'Payment verified successfully',
    });
  } catch (error) {
    console.error('Error in verifyPayment:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error during payment verification',
    });
  }
};
