const mongoose = require('mongoose');

const CronRunSchema = new mongoose.Schema({
  runAt: { type: Date, required: true, default: Date.now },
  status: { type: String, enum: ['success', 'failure'], required: true },
  upserted: { type: Number, default: 0 },
  failed: { type: Number, default: 0 },
  durationMs: { type: Number },
  error: { type: String },
});

module.exports = mongoose.model('CronRun', CronRunSchema);
