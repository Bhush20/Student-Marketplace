const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Helper to check IIIT Pune college email format
const isIIITPuneEmail = (email) => {
  const lower = email.toLowerCase().trim();
  return lower.endsWith('iiitp.ac.in');
};

// --- REGISTER ROUTE ---
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, college, studentId } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ msg: 'Please provide all required fields' });
    }

    // IIIT Pune Domain Restriction
    if (!isIIITPuneEmail(email)) {
      return res.status(400).json({ 
        msg: 'Access Restricted: Only IIIT Pune students with official @...iiitp.ac.in email are permitted to register.' 
      });
    }

    let user = await User.findOne({ email: email.toLowerCase() });
    if (user) return res.status(400).json({ msg: 'User already exists with this email' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Auto-extract roll/MIS from email like 112415084@cse.iiitp.ac.in
    const extractedId = email.split('@')[0];
    const finalStudentId = studentId || extractedId;

    user = new User({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      college: college || 'Indian Institute of Information Technology, Pune (IIIT Pune)',
      studentId: finalStudentId,
      isVerified: true // Automatically verified for IIIT Pune official domain
    });

    await user.save();

    // Generate JWT token
    const payload = { 
      user: { 
        id: user.id, 
        name: user.name, 
        email: user.email, 
        college: user.college 
      } 
    };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'super_secret_marketplace_key_123', { expiresIn: '7d' });

    res.status(201).json({
      msg: 'User registered successfully!',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        college: user.college,
        studentId: user.studentId,
        isVerified: user.isVerified,
        rating: user.rating
      }
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: err.message });
  }
});

// --- LOGIN ROUTE ---
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ msg: 'Please enter both email and password' });
    }

    // 1. Check if the user exists
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(400).json({ msg: 'Invalid credentials' });

    // 2. Check if the password matches
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });

    // 3. Generate token
    const payload = { 
      user: { 
        id: user.id, 
        name: user.name, 
        email: user.email, 
        college: user.college 
      } 
    };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'super_secret_marketplace_key_123', { expiresIn: '7d' });

    // 4. Send token and user data
    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        college: user.college,
        studentId: user.studentId,
        isVerified: user.isVerified,
        rating: user.rating,
        phone: user.phone || ''
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: err.message });
  }
});

// --- GET CURRENT USER (/me) ---
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ msg: 'User not found' });
    res.json(user);
  } catch (err) {
    console.error('Get current user error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;