import Message from '../models/Message.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';

// @desc    Send message
// @route   POST /api/messages
// @access  Private
export const sendMessage = async (req, res, next) => {
  try {
    const { recipientId, content, type = 'text' } = req.body;

    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return next(ApiError.notFound('Recipient not found'));
    }

    const conversation = Message.getConversationId(
      req.user._id.toString(),
      recipientId
    );

    const message = await Message.create({
      conversation,
      sender: req.user._id,
      recipient: recipientId,
      content,
      type,
    });

    const populatedMessage = await Message.findById(message._id)
      .populate('sender', 'firstName lastName avatar')
      .populate('recipient', 'firstName lastName avatar');

    // Emit socket event if available
    if (req.app.get('io')) {
      req.app.get('io').to(recipientId).emit('new_message', populatedMessage);
    }

    res.status(201).json({
      success: true,
      data: { message: populatedMessage },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get conversations
// @route   GET /api/messages/conversations
// @access  Private
export const getConversations = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Get latest message from each conversation
    const conversations = await Message.aggregate([
      {
        $match: {
          $or: [{ sender: userId }, { recipient: userId }],
          isDeleted: false,
        },
      },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: '$conversation',
          lastMessage: { $first: '$$ROOT' },
          unreadCount: {
            $sum: {
              $cond: [
                { $and: [{ $eq: ['$recipient', userId] }, { $eq: ['$isRead', false] }] },
                1,
                0,
              ],
            },
          },
        },
      },
      { $sort: { 'lastMessage.createdAt': -1 } },
    ]);

    // Populate user info
    const populatedConversations = await Promise.all(
      conversations.map(async (conv) => {
        const otherUserId =
          conv.lastMessage.sender.toString() === userId.toString()
            ? conv.lastMessage.recipient
            : conv.lastMessage.sender;

        const otherUser = await User.findById(otherUserId).select(
          'firstName lastName avatar'
        );

        return {
          conversationId: conv._id,
          otherUser,
          lastMessage: {
            content: conv.lastMessage.content,
            createdAt: conv.lastMessage.createdAt,
            sender: conv.lastMessage.sender,
          },
          unreadCount: conv.unreadCount,
        };
      })
    );

    res.json({
      success: true,
      data: { conversations: populatedConversations },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get messages in conversation
// @route   GET /api/messages/:userId
// @access  Private
export const getMessages = async (req, res, next) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const conversation = Message.getConversationId(
      req.user._id.toString(),
      req.params.userId
    );

    const skip = (Number(page) - 1) * Number(limit);

    const [messages, total] = await Promise.all([
      Message.find({ conversation, isDeleted: false })
        .populate('sender', 'firstName lastName avatar')
        .populate('recipient', 'firstName lastName avatar')
        .sort('-createdAt')
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Message.countDocuments({ conversation, isDeleted: false }),
    ]);

    // Mark messages as read
    await Message.updateMany(
      {
        conversation,
        recipient: req.user._id,
        isRead: false,
      },
      { isRead: true, readAt: new Date() }
    );

    res.json({
      success: true,
      data: {
        messages: messages.reverse(),
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete message
// @route   DELETE /api/messages/:id
// @access  Private
export const deleteMessage = async (req, res, next) => {
  try {
    const message = await Message.findById(req.params.id);

    if (!message) {
      return next(ApiError.notFound('Message not found'));
    }

    if (message.sender.toString() !== req.user._id.toString()) {
      return next(ApiError.forbidden('Not authorized'));
    }

    message.isDeleted = true;
    await message.save();

    res.json({
      success: true,
      message: 'Message deleted',
    });
  } catch (error) {
    next(error);
  }
};
