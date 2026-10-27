const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true,
    trim: true
  },
  price: { 
    type: Number, 
    required: true 
  },
  condition: { 
    type: String, 
    required: true,
    enum: ['Brand New', 'New', 'Like New', 'Used (Good)', 'Used']
  },
  category: { 
    type: String, 
    required: true,
    enum: ['Textbooks', 'Electronics', 'Housing', 'Dorm Gear', 'Cycles & Mobility', 'Others']
  },
  description: { 
    type: String, 
    required: true 
  },
  image: { 
    type: String, 
    default: ''
  },
  campusLocation: {
    type: String,
    default: 'Campus Main Gate / Library'
  },
  college: {
    type: String,
    default: ''
  },
  seller: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true
  },
  status: {
    type: String,
    enum: ['available', 'sold'],
    default: 'available'
  },
  views: {
    type: Number,
    default: 0
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

module.exports = mongoose.model('Product', ProductSchema);