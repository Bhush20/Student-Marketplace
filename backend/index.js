const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
require('dotenv').config();

const Message = require('./models/Message');

const app = express();
const server = http.createServer(app);

// <--- CHANGE 1: Allowed frontend URLs define kiye
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  process.env.CLIENT_URL
].filter(Boolean);

// <--- CHANGE 2: Socket.io mein '*' ki jagah allowedOrigins lagaya
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST']
  } 
});

// <--- CHANGE 3: Express CORS mein bhi allowedOrigins lagaya
app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ limit: '20mb', extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/product'));
app.use('/api/chat', require('./routes/chat'));
app.use('/api/reviews', require('./routes/review'));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Student Marketplace Backend', timestamp: new Date() });
});

// Socket.io Real-time Chat Handlers
io.on('connection', (socket) => {
  console.log('⚡ Socket client connected:', socket.id);

  // Join a unique chat room for a buyer and seller regarding a product
  socket.on('join_chat', ({ productId, userId, otherUserId }) => {
    if (!productId || !userId || !otherUserId) return;
    const roomKey = `room_${productId}_${[userId, otherUserId].sort().join('_')}`;
    socket.join(roomKey);
    console.log(`User ${userId} joined room: ${roomKey}`);
  });

  // Handle incoming message
  socket.on('send_message', async (data) => {
    const { senderId, receiverId, productId, text } = data;
    if (!senderId || !receiverId || !productId || !text) return;

    try {
      // Save message in DB
      const newMessage = new Message({
        sender: senderId,
        receiver: receiverId,
        product: productId,
        text: text.trim()
      });
      const savedMsg = await newMessage.save();
      const populatedMsg = await Message.findById(savedMsg._id)
        .populate('sender', 'name avatar college isVerified')
        .populate('receiver', 'name avatar college isVerified');

      const roomKey = `room_${productId}_${[senderId, receiverId].sort().join('_')}`;
      io.to(roomKey).emit('receive_message', populatedMsg);
    } catch (err) {
      console.error('Socket send_message error:', err);
    }
  });

  // Typing indicators
  socket.on('typing', ({ productId, userId, otherUserId, isTyping }) => {
    const roomKey = `room_${productId}_${[userId, otherUserId].sort().join('_')}`;
    socket.to(roomKey).emit('user_typing', { userId, isTyping });
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Database connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/student_marketplace';

mongoose.connect(MONGO_URI)
  .then(() => console.log(' Connected to MongoDB (Student Marketplace Database)'))
  .catch((err) => console.log(' Database connection error:', err));

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});