const mongoose = require('mongoose');

const fieldSchema = new mongoose.Schema({
  id: { type: String, required: true },
  type: {
    type: String,
    enum: ['text', 'email', 'textarea', 'dropdown', 'checkbox', 'rating', 'nps', 'feedback'],
    required: true
  },
  label: { type: String, required: true },
  placeholder: { type: String, default: '' },
  required: { type: Boolean, default: false },
  options: [String], // for dropdown and checkbox
});

const appearanceSchema = new mongoose.Schema({
  primaryColor: { type: String, default: '#6366f1' },
  backgroundColor: { type: String, default: '#ffffff' },
  textColor: { type: String, default: '#1f2937' },
  fontFamily: { type: String, default: 'Inter, sans-serif' },
  borderRadius: { type: String, default: '8px' },
  position: {
    type: String,
    enum: ['bottom-right', 'bottom-left', 'center', 'inline'],
    default: 'bottom-right'
  },
  submitButtonLabel: { type: String, default: 'Submit' },
  formTitle: { type: String, default: 'Feedback' },
  thankYouMessage: { type: String, default: 'Thank you for your feedback!' }
});

const formSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Form name is required'],
    trim: true
  },
  description: { type: String, default: '' },
  fields: [fieldSchema],
  appearance: { type: appearanceSchema, default: () => ({}) },
  isActive: { type: Boolean, default: true },
  embedDomain: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Form', formSchema);
