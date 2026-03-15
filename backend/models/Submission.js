const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  form: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Form',
    required: true
  },
  responses: {
    type: Map,
    of: mongoose.Schema.Types.Mixed
  },
  metadata: {
    userAgent: String,
    referrer: String,
    pageUrl: String,
    ipAddress: String
  }
}, { timestamps: true });

module.exports = mongoose.model('Submission', submissionSchema);
