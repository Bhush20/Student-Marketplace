const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Product = require('./models/Product');
const Review = require('./models/Review');

const seedData = async () => {
  try {
    const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/student_marketplace';
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB for IIIT Pune seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    await Review.deleteMany({});

    // Create Demo Users for IIIT Pune
    const salt = await bcrypt.genSalt(10);
    const demoPassword = await bcrypt.hash('password123', salt);

    const user1 = await User.create({
      name: 'Bhushan Jadhav',
      email: '112415084@cse.iiitp.ac.in',
      password: demoPassword,
      college: 'Indian Institute of Information Technology, Pune (IIIT Pune)',
      studentId: '112415084',
      phone: '+91 98765 43210',
      isVerified: true,
      rating: 4.9,
      ratingCount: 14
    });

    const user2 = await User.create({
      name: 'Aarav Sharma',
      email: '112415050@ece.iiitp.ac.in',
      password: demoPassword,
      college: 'Indian Institute of Information Technology, Pune (IIIT Pune)',
      studentId: '112415050',
      phone: '+91 98222 11111',
      isVerified: true,
      rating: 4.8,
      ratingCount: 8
    });

    const user3 = await User.create({
      name: 'Ananya Deshmukh',
      email: '112415012@cse.iiitp.ac.in',
      password: demoPassword,
      college: 'Indian Institute of Information Technology, Pune (IIIT Pune)',
      studentId: '112415012',
      phone: '+91 98333 22222',
      isVerified: true,
      rating: 5.0,
      ratingCount: 6
    });

    // Create Demo Products for IIIT Pune
    const products = [
      {
        title: 'Casio FX-991EX Classwiz Scientific Calculator',
        price: 950,
        condition: 'Like New',
        category: 'Electronics',
        campusLocation: 'IIIT Pune Central Library / Reading Hall',
        college: 'Indian Institute of Information Technology, Pune (IIIT Pune)',
        description: 'Original Casio scientific calculator used for 1 semester in Engineering Mathematics. Perfect condition with hard case and warranty card.',
        image: 'https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?w=600&auto=format&fit=crop&q=80',
        seller: user1._id,
        views: 52,
        status: 'available'
      },
      {
        title: 'Introduction to Algorithms (CLRS 3rd Edition)',
        price: 750,
        condition: 'Used (Good)',
        category: 'Textbooks',
        campusLocation: 'Academic Block - CSE Labs',
        college: 'Indian Institute of Information Technology, Pune (IIIT Pune)',
        description: 'Standard textbook for Data Structures and Algorithms at IIIT Pune. Complete with handwritten notes and bookmarks for important DP problems.',
        image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80',
        seller: user1._id,
        views: 89,
        status: 'available'
      },
      {
        title: 'Firefox Target 21-Speed Mountain Gear Bicycle',
        price: 4800,
        condition: 'Used (Good)',
        category: 'Cycles & Mobility',
        campusLocation: 'IIIT Pune Hostel Cycle Stand',
        college: 'Indian Institute of Information Technology, Pune (IIIT Pune)',
        description: 'Extremely smooth gear cycle for campus commuting. Recently serviced with new dual disc brake pads and campus parking sticker.',
        image: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=600&auto=format&fit=crop&q=80',
        seller: user2._id,
        views: 135,
        status: 'available'
      },
      {
        title: 'Ergonomic LED Study Lamp with 3 Color Modes & USB Port',
        price: 650,
        condition: 'Brand New',
        category: 'Dorm Gear',
        campusLocation: 'Girls Hostel Gate / Main Reception',
        college: 'Indian Institute of Information Technology, Pune (IIIT Pune)',
        description: 'Warm and cool white brightness levels. Ideal for late-night exam prep without disturbing roommates. Unopened extra unit.',
        image: 'https://images.unsplash.com/photo-1534349762230-e0cadf78f5da?w=600&auto=format&fit=crop&q=80',
        seller: user3._id,
        views: 41,
        status: 'available'
      },
      {
        title: 'Logitech K380 Multi-Device Bluetooth Wireless Keyboard',
        price: 1600,
        condition: 'Like New',
        category: 'Electronics',
        campusLocation: 'IIIT Pune Academic Block Lab 2',
        college: 'Indian Institute of Information Technology, Pune (IIIT Pune)',
        description: 'Compact grey wireless keyboard. Seamlessly pairs with laptop, iPad, and phone. Great for college coding assignments.',
        image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=80',
        seller: user1._id,
        views: 74,
        status: 'available'
      },
      {
        title: 'Prestige 1.5L Stainless Steel Electric Kettle for Hostel',
        price: 550,
        condition: 'Like New',
        category: 'Dorm Gear',
        campusLocation: 'Boys Hostel Mess Area',
        college: 'Indian Institute of Information Technology, Pune (IIIT Pune)',
        description: 'Fast boiling electric kettle. Essential for making late night tea, coffee, and maggi in hostel rooms.',
        image: 'https://images.unsplash.com/photo-1578643463396-0997cb5328c1?w=600&auto=format&fit=crop&q=80',
        seller: user2._id,
        views: 110,
        status: 'available'
      }
    ];

    await Product.insertMany(products);

    // Create Demo Reviews
    await Review.create({
      seller: user1._id,
      reviewer: user2._id,
      rating: 5,
      comment: 'Super fast meetup at the IIIT Pune library! The calculator was in mint condition just as described.'
    });

    await Review.create({
      seller: user1._id,
      reviewer: user3._id,
      rating: 5,
      comment: 'Very polite senior from CSE batch, gave great course advice along with the book!'
    });

    console.log('✅ IIIT Pune database seeded successfully with verified students and campus listings!');
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
};

seedData();
