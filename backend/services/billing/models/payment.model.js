import mongoose, { Schema } from 'mongoose';

const paymentSchema = new Schema(
  {
    user: {
      type: String,
      required: true,
    },
    orderId: {
      type: String,
      required: true,
      unique: true,
    },
    paymentId: {
      type: String,
      unique: true,
      sparse: true,
    },
    amount: {
      type: Number,
      required: true,
      min: [0, 'Amount cannot be negative'],
    },
    currency: {
      type: String,
      default: 'INR',
      trim: true,
      uppercase: true,
    },
    credits: {
      type: Number,
      required: true,
      min: [0, 'Credits cannot be negative'],
    },
    plan: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['created', 'paid', 'failed'],
      default: 'created',
    },
  },
  { timestamps: true },
);

export const Payment = mongoose.model('Payment', paymentSchema);
