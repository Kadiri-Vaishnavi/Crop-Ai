const express = require('express');
const History = require('../models/History');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// ══════════════════════════════════════════════════════════════════════════
// @route   POST /api/history
// @desc    Save a new crop recommendation
// @access  Private
// ══════════════════════════════════════════════════════════════════════════
router.post('/', protect, async (req, res) => {
  try {
    const { recommendedCrop, nitrogen, phosphorus, potassium, temperature, humidity, ph, rainfall } = req.body;

    const newHistory = await History.create({
      userId: req.user._id,
      recommendedCrop,
      nitrogen,
      phosphorus,
      potassium,
      temperature,
      humidity,
      ph,
      rainfall
    });

    res.status(201).json({
      success: true,
      data: newHistory
    });
  } catch (err) {
    console.error('[HISTORY POST ERROR]', err.message);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

// ══════════════════════════════════════════════════════════════════════════
// @route   GET /api/history
// @desc    Get last 10 recommendations for user
// @access  Private
// ══════════════════════════════════════════════════════════════════════════
router.get('/', protect, async (req, res) => {
  try {
    const history = await History.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      data: history
    });
  } catch (err) {
    console.error('[HISTORY GET ERROR]', err.message);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

// ══════════════════════════════════════════════════════════════════════════
// @route   DELETE /api/history
// @desc    Clear all history for user
// @access  Private
// ══════════════════════════════════════════════════════════════════════════
router.delete('/', protect, async (req, res) => {
  try {
    await History.deleteMany({ userId: req.user._id });

    res.status(200).json({
      success: true,
      message: 'History cleared successfully'
    });
  } catch (err) {
    console.error('[HISTORY DELETE ERROR]', err.message);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

module.exports = router;
