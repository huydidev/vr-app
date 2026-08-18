import express from 'express';
import { 
  getMyMessages, 
  sendMessageFromCustomer, 
  getAllConversations, 
  getConversationMessages, 
  sendMessageFromAdmin 
} from '../controllers/chatController.js';
import { authMiddleware } from '../controllers/authController.js';

const router = express.Router();

// Khách hàng
router.get('/my-messages', authMiddleware, getMyMessages);
router.post('/my-messages', authMiddleware, sendMessageFromCustomer);

// Admin
router.get('/conversations', authMiddleware, getAllConversations);
router.get('/conversations/:userId', authMiddleware, getConversationMessages);
router.post('/conversations/:userId', authMiddleware, sendMessageFromAdmin);

export default router;
