import { Router } from 'express';
import {
  createConversationController,
  getConversationsController,
  getMessageController,
  saveMessageController,
  updateConversationController,
} from '../controllers/chat.controller.js';

export const router = Router();

router.post('/create-conversation', createConversationController);
router.get('/get-conversations', getConversationsController);
router.patch('/update-conversation', updateConversationController);
router.post('/save-message', saveMessageController);
router.get('/get-messages/:conversationId', getMessageController);
