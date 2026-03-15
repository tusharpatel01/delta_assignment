const express = require('express');
const router = express.Router();
const Submission = require('../models/Submission');
const Form = require('../models/Form');
const { protect } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// @route   GET /api/submissions/:formId
// @desc    Get all submissions for a form
// @access  Private
router.get('/:formId', async (req, res) => {
  try {
    // Verify form belongs to user
    const form = await Form.findOne({ _id: req.params.formId, user: req.user._id });
    if (!form) return res.status(404).json({ message: 'Form not found' });

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const total = await Submission.countDocuments({ form: req.params.formId });
    const submissions = await Submission.find({ form: req.params.formId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      submissions,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/submissions/:id
// @desc    Delete a single submission
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id).populate('form');
    if (!submission) return res.status(404).json({ message: 'Submission not found' });

    // Verify form belongs to user
    if (submission.form.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await submission.deleteOne();
    res.json({ message: 'Submission deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
