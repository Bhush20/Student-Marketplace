const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const User = require('../models/User');
const auth = require('../middleware/auth');

// 1. Add review for a seller (POST /api/reviews)
router.post('/', auth, async (req, res) => {
  try {
    const { sellerId, rating, comment } = req.body;

    if (!sellerId || !rating || !comment) {
      return res.status(400).json({ msg: 'Please provide rating, comment, and seller ID' });
    }

    if (sellerId === req.user.id) {
      return res.status(400).json({ msg: 'You cannot rate yourself' });
    }

    const newReview = new Review({
      seller: sellerId,
      reviewer: req.user.id,
      rating: Number(rating),
      comment: comment.trim()
    });

    await newReview.save();

    // Recalculate seller rating
    const allReviews = await Review.find({ seller: sellerId });
    const avgRating = (allReviews.reduce((acc, curr) => acc + curr.rating, 0) / allReviews.length).toFixed(1);

    await User.findByIdAndUpdate(sellerId, {
      rating: Number(avgRating),
      ratingCount: allReviews.length
    });

    const populatedReview = await Review.findById(newReview._id)
      .populate('reviewer', 'name college isVerified');

    res.status(201).json({ review: populatedReview, newAverage: Number(avgRating) });
  } catch (error) {
    console.error('Error adding review:', error.message);
    res.status(500).json({ error: 'Server error adding review' });
  }
});

// 2. Get reviews for a specific seller (GET /api/reviews/seller/:sellerId)
router.get('/seller/:sellerId', async (req, res) => {
  try {
    const reviews = await Review.find({ seller: req.params.sellerId })
      .populate('reviewer', 'name college isVerified')
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (error) {
    console.error('Error fetching reviews:', error.message);
    res.status(500).json({ error: 'Server error fetching reviews' });
  }
});

module.exports = router;
