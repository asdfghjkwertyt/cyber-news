const mongoose = require('mongoose');

const NewsSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    url: { type: String, required: true, unique: true, index: true },
    image: { type: String },
    publishedAt: { type: Date },
    contentSnippet: { type: String },
    category: { type: String, required: true, enum: ['tech', 'cybersecurity'], index: true },
    source: { type: String, required: true },
  },
  { timestamps: true },
);

NewsSchema.index({ url: 1 }, { unique: true });
NewsSchema.index({ category: 1, publishedAt: -1 }); // For filtering by category and sorting by date
NewsSchema.index({ publishedAt: -1 }); // For general date sorting

// Remove old articles automatically (default 30 days) to keep storage bounded
const ttlDays = Number(process.env.NEWS_TTL_DAYS) || 30;
NewsSchema.index({ createdAt: 1 }, { expireAfterSeconds: ttlDays * 24 * 60 * 60 });

module.exports = mongoose.model('News', NewsSchema);
