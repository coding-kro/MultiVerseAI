import mongoose, { Schema } from 'mongoose';

const userSchema = new Schema(
  {
    firebaseUid: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    name: {
      type: String,
    },
    email: {
      type: String,
      unique: true,
      lowercase: true,
      sparse: true,
    },
    avatar: {
      type: String,
    },
    plan: {
      type: String,
      default: 'free',
    },
    credits: {
      type: Number,
      default: 100,
      min: [0, 'Credits cannot be negative'],
    },
    totalCredits: {
      type: Number,
      default: 100,
      min: [0, 'Total credits cannot be negative'],
    },
    planExpiresAt: {
      type: Date,
    },
  },
  { timestamps: true },
);

export const User = mongoose.model('User', userSchema);
