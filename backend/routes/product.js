const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const auth = require('../middleware/auth');

// 1. Dashboard search and filter products (GET /api/products)
router.get('/', async (req, res) => {
  try {
    const { search, category, condition, sort, status } = req.query;
    let query = {};

    // Filter by status if provided, or show all
    if (status) {
      query.status = status;
    }

    // Filter by category
    if (category && category !== 'All') {
      query.category = category;
    }

    // Filter by condition
    if (condition && condition !== 'All') {
      query.condition = condition;
    }

    // Search keyword
    if (search && search.trim() !== '') {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { category: searchRegex }
      ];
    }

    // Sorting
    let sortOption = { createdAt: -1 }; // default newest first
    if (sort === 'price_asc') {
      sortOption = { price: 1 };
    } else if (sort === 'price_desc') {
      sortOption = { price: -1 };
    } else if (sort === 'popular') {
      sortOption = { views: -1 };
    }

    const products = await Product.find(query)
      .populate('seller', 'name email college isVerified rating phone studentId')
      .sort(sortOption);

    res.json(products);
  } catch (error) {
    console.error('Error fetching products:', error.message);
    res.status(500).json({ error: 'Server Error occurred while fetching products' });
  }
});

// 2. Get current user's listings (GET /api/products/user/my-listings)
router.get('/user/my-listings', auth, async (req, res) => {
  try {
    const products = await Product.find({ seller: req.user.id })
      .sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    console.error('Error fetching user listings:', error.message);
    res.status(500).json({ error: 'Server error fetching user listings' });
  }
});

// 3. Get single product detail by ID (GET /api/products/:id)
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('seller', 'name email college isVerified rating phone studentId');

    if (!product) {
      return res.status(404).json({ msg: 'Product not found' });
    }

    // Increment view count
    product.views = (product.views || 0) + 1;
    await product.save();

    res.json(product);
  } catch (error) {
    console.error('Error fetching product detail:', error.message);
    res.status(500).json({ error: 'Server error fetching product detail' });
  }
});

// 4. Add new product listing (POST /api/products/add)
router.post('/add', auth, async (req, res) => {
  try {
    const { title, price, condition, category, description, image, campusLocation } = req.body;

    if (!title || !price || !condition || !category || !description) {
      return res.status(400).json({ msg: 'Please enter all required fields' });
    }

    const newProduct = new Product({
      title,
      price: Number(price),
      condition,
      category,
      description,
      image: image || '',
      campusLocation: campusLocation || 'Campus Library / Canteen',
      college: req.user.college || '',
      seller: req.user.id
    });

    const savedProduct = await newProduct.save();
    const populated = await Product.findById(savedProduct._id)
      .populate('seller', 'name email college isVerified rating studentId');

    res.status(201).json(populated);
  } catch (error) {
    console.error('Error adding product:', error.message);
    res.status(500).json({ error: 'Server Error occurred while adding product' });
  }
});

// 5. Toggle status (available/sold) (PATCH /api/products/:id/status)
router.patch('/:id/status', auth, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ msg: 'Product not found' });
    }

    // Check ownership
    if (product.seller.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'Unauthorized: Not your listing' });
    }

    product.status = product.status === 'sold' ? 'available' : 'sold';
    await product.save();

    res.json(product);
  } catch (error) {
    console.error('Error updating status:', error.message);
    res.status(500).json({ error: 'Server error updating status' });
  }
});

// 6. Delete listing (DELETE /api/products/:id)
router.delete('/:id', auth, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ msg: 'Product not found' });
    }

    // Check ownership
    if (product.seller.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'Unauthorized: Not your listing' });
    }

    await Product.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Product listing removed successfully' });
  } catch (error) {
    console.error('Error deleting product:', error.message);
    res.status(500).json({ error: 'Server error deleting product' });
  }
});

module.exports = router;