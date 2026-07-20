import mongoose, { Schema } from 'mongoose';

const messageModel = new Schema(
  {
    conversationId: {
      type: Schema.Types.ObjectId,
      ref: 'Conversation',
      required: true,
    },
    role: {
      type: String,
      enum: ['user', 'assistant'],
      required: true,
    },
    content: {
      type: String,
      trim: true,
      required: true,
    },
    images: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true },
);

export const Message = mongoose.model('Message', messageModel);
