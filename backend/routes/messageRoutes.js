import express from 'express';
import {
  sendMessage,
  getConversations,
  getMessages,
  deleteMessage,
} from '../controllers/messageController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.post('/', sendMessage);
router.get('/conversations', getConversations);
router.get('/:userId', getMessages);
router.delete('/:id', deleteMessage);

export default router;
