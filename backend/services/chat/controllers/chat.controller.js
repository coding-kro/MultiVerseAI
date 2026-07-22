import { Conversation } from '../models/conversation.model.js';
import { Message } from '../models/message.model.js';

export const createConversationController = async (req, res) => {
  try {
    const userId = req.headers['x-user-id'];

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: User ID is missing or invalid',
      });
    }
    // console.log(userId);

    const conversation = await Conversation.create({
      userId,
    });

    return res.status(201).json({
      success: true,
      message: 'New conversation created successfully',
      conversation,
    });
  } catch (error) {
    console.error('Error in createConversationController:', error);

    return res.status(500).json({
      success: false,
      message:
        'An internal server error occurred while creating the conversation',
    });
  }
};

export const getConversationsController = async (req, res) => {
  try {
    const userId = req.headers['x-user-id'];

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'UserId not found in request headers',
      });
    }

    // console.log(userId);

    const conversations = await Conversation.find({
      userId,
    }).sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      message: 'conversations fetched successfully',
      conversations,
    });
  } catch (error) {
    console.error('Error in getConversationsController:', error);

    return res.status(500).json({
      success: false,
      message: 'An internal server error occurred while fetching conversations',
    });
  }
};

export const updateConversationController = async (req, res) => {
  try {
    const { id, title } = req.body;

    if (!id || !title) {
      return res.status(400).json({
        success: false,
        message: 'Both id and title are required',
      });
    }

    const conversation = await Conversation.findByIdAndUpdate(
      id,
      {
        title,
      },
      { new: true, runValidators: true },
    ).sort({ updatedAt: -1 });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Conversation title updated successfully',
      conversation,
    });
  } catch (error) {
    console.error('Error in updateConversationController:', error);

    return res.status(500).json({
      success: false,
      message:
        'An internal server error occurred while updating the conversation',
    });
  }
};

export const saveMessageController = async (req, res) => {
  try {
    const { conversationId, role, content, images, artifacts } = req.body;

    if (!conversationId || !role || !content) {
      return res.status(400).json({
        success: false,
        message: 'conversationId, role, and content are all required',
      });
    }

    const createdMessage = await Message.create({
      conversationId,
      content,
      role,
      images,
      artifacts,
    });

    return res.status(201).json({
      success: true,
      message: 'Message created successfully',
      message: createdMessage,
    });
  } catch (error) {
    console.error('Error in saveMessageController:', error);

    return res.status(500).json({
      success: false,
      message: 'An internal server error occurred while saving the message',
    });
  }
};

export const getMessageController = async (req, res) => {
  try {
    const { conversationId } = req.params;

    if (!conversationId) {
      return res.status(400).json({
        success: false,
        message: 'Conversation ID is required',
      });
    }

    const messages = await Message.find({
      conversationId,
    }).sort({ createdAt: 1 });

    if (!messages) {
      return res.status(400).json({
        success: false,
        message: 'Messages not found ',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Messages fetch successfully',
      messages,
    });
  } catch (error) {
    console.error('Error in getMessageController:', error);

    res.status(500).json({
      success: false,
      message: 'An internal server error occurred while retrieving messages',
    });
  }
};
