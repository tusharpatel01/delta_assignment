const express = require('express');
const router = express.Router();
const Form = require('../models/Form');
const Submission = require('../models/Submission');

// @route   GET /api/public/forms/:id
// @desc    Get public form config (used by embedded widget)
// @access  Public
router.get('/forms/:id', async (req, res) => {
  try {
    const form = await Form.findOne({ _id: req.params.id, isActive: true })
      .select('-user');
    if (!form) return res.status(404).json({ message: 'Form not found or inactive' });
    res.json(form);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/public/submissions/:formId
// @desc    Submit form response (used by embedded widget)
// @access  Public
router.post('/submissions/:formId', async (req, res) => {
  try {
    const form = await Form.findOne({ _id: req.params.formId, isActive: true });
    if (!form) return res.status(404).json({ message: 'Form not found or inactive' });

    const { responses, metadata } = req.body;

    const submission = await Submission.create({
      form: req.params.formId,
      responses: responses || {},
      metadata: {
        userAgent: req.headers['user-agent'],
        referrer: metadata?.referrer || '',
        pageUrl: metadata?.pageUrl || '',
        ipAddress: req.ip
      }
    });

    res.status(201).json({
      message: form.appearance?.thankYouMessage || 'Thank you for your feedback!',
      submissionId: submission._id
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
