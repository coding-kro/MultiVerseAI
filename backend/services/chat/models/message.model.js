import mongoose, { Schema } from 'mongoose';

const messageModel = new Schema(
  {
    conversationId: {
      type: Schema.Types.ObjectId,
      ref: 'Conversation',
    },
    role: {
      type: 'String',
      enum: ['user', 'assistant'],
    },
    content: {
      type: String,
      trim: true,
      required: true,
    },
  },
  { timestamps: true },
);

export const Message = mongoose.model('Message', messageModel);
