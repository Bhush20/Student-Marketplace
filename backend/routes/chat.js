const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const Product = require('../models/Product');
const User = require('../models/User');
const auth = require('../middleware/auth');

// 1. Get chat history for a specific product between current user and another user
router.get('/history/:productId/:otherUserId', auth, async (req, res) => {
  try {
    const { productId, otherUserId } = req.params;
    const currentUserId = req.user.id;

    const messages = await Message.find({
      product: productId,
      $or: [
        { sender: currentUserId, receiver: otherUserId },
        { sender: otherUserId, receiver: currentUserId }
      ]
    })
      .populate('sender', 'name avatar college isVerified')
      .populate('receiver', 'name avatar college isVerified')
      .sort({ createdAt: 1 });

    // Mark unread messages sent to current user as read
    await Message.updateMany(
      { product: productId, sender: otherUserId, receiver: currentUserId, read: false },
      { $set: { read: true } }
    );

    res.json(messages);
  } catch (error) {
    console.error('Error fetching chat history:', error.message);
    res.status(500).json({ error: 'Server error fetching chat history' });
  }
});

// 2. Get all conversations list for current user
router.get('/conversations', auth, async (req, res) => {
  try {
    const currentUserId = req.user.id;

    // Find all messages involving current user
    const messages = await Message.find({
      $or: [{ sender: currentUserId }, { receiver: currentUserId }]
    })
      .populate('sender', 'name avatar college isVerified')
      .populate('receiver', 'name avatar college isVerified')
      .populate('product', 'title price image status')
      .sort({ createdAt: -1 });

    // Group into distinct conversations by product + otherUser
    const conversationMap = new Map();

    for (const msg of messages) {
      if (!msg.product) continue;
      const otherUser = msg.sender._id.toString() === currentUserId ? msg.receiver : msg.sender;
      if (!otherUser) continue;

      const convKey = `${msg.product._id}_${otherUser._id}`;
      if (!conversationMap.has(convKey)) {
        conversationMap.set(convKey, {
          product: msg.product,
          otherUser: otherUser,
          lastMessage: msg.text,
          lastMessageTime: msg.createdAt,
          unread: !msg.read && msg.receiver._id.toString() === currentUserId
        });
      }
    }

    res.json(Array.from(conversationMap.values()));
  } catch (error) {
    console.error('Error fetching conversations:', error.message);
    res.status(500).json({ error: 'Server error fetching conversations' });
  }
});

// 3. Fallback HTTP route to send message (if socket drops)
router.post('/send', auth, async (req, res) => {
  try {
    const { receiverId, productId, text } = req.body;

    if (!receiverId || !productId || !text) {
      return res.status(400).json({ msg: 'Missing required message parameters' });
    }

    const newMessage = new Message({
      sender: req.user.id,
      receiver: receiverId,
      product: productId,
      text: text.trim()
    });

    const saved = await newMessage.save();
    const populated = await Message.findById(saved._id)
      .populate('sender', 'name avatar college isVerified')
      .populate('receiver', 'name avatar college isVerified');

    res.status(201).json(populated);
  } catch (error) {
    console.error('Error sending message:', error.message);
    res.status(500).json({ error: 'Server error sending message' });
  }
});

module.exports = router;
