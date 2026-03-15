const express = require('express');
const router = express.Router();
const Form = require('../models/Form');
const Submission = require('../models/Submission');
const { protect } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// @route   GET /api/forms
// @desc    Get all forms for logged-in user
// @access  Private
router.get('/', async (req, res) => {
  try {
    const forms = await Form.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(forms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/forms
// @desc    Create a new form
// @access  Private
router.post('/', async (req, res) => {
  try {
    const { name, description, fields, appearance } = req.body;

    const form = await Form.create({
      user: req.user._id,
      name,
      description,
      fields: fields || [],
      appearance: appearance || {}
    });

    res.status(201).json(form);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/forms/:id
// @desc    Get a single form
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const form = await Form.findOne({ _id: req.params.id, user: req.user._id });
    if (!form) return res.status(404).json({ message: 'Form not found' });
    res.json(form);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/forms/:id
// @desc    Update a form
// @access  Private
router.put('/:id', async (req, res) => {
  try {
    const form = await Form.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!form) return res.status(404).json({ message: 'Form not found' });
    res.json(form);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/forms/:id
// @desc    Delete a form
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const form = await Form.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!form) return res.status(404).json({ message: 'Form not found' });
    // Also delete all submissions for this form
    await Submission.deleteMany({ form: req.params.id });
    res.json({ message: 'Form deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/forms/:id/analytics
// @desc    Get analytics for a form
// @access  Private
router.get('/:id/analytics', async (req, res) => {
  try {
    const form = await Form.findOne({ _id: req.params.id, user: req.user._id });
    if (!form) return res.status(404).json({ message: 'Form not found' });

    const submissions = await Submission.find({ form: req.params.id }).sort({ createdAt: 1 });

    const totalSubmissions = submissions.length;

    // Calculate average rating and NPS
    let ratingSum = 0, ratingCount = 0;
    let npsSum = 0, npsCount = 0;

    submissions.forEach(sub => {
      form.fields.forEach(field => {
        const val = sub.responses.get(field.id);
        if (field.type === 'rating' && val != null) {
          ratingSum += Number(val);
          ratingCount++;
        }
        if (field.type === 'nps' && val != null) {
          npsSum += Number(val);
          npsCount++;
        }
      });
    });

    const avgRating = ratingCount > 0 ? (ratingSum / ratingCount).toFixed(1) : null;
    const avgNps = npsCount > 0 ? (npsSum / npsCount).toFixed(1) : null;

    // Submissions over time (last 30 days grouped by day)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const dailyCounts = {};
    submissions
      .filter(s => s.createdAt >= thirtyDaysAgo)
      .forEach(s => {
        const day = s.createdAt.toISOString().split('T')[0];
        dailyCounts[day] = (dailyCounts[day] || 0) + 1;
      });

    const timelineData = Object.entries(dailyCounts)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, count]) => ({ date, count }));

    res.json({
      totalSubmissions,
      avgRating,
      avgNps,
      timelineData
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
