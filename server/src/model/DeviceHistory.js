const mongoose = require('mongoose');

const deviceHistorySchema = new mongoose.Schema(
  {
    deviceId: { type: String, required: true, index: true },
    status: { type: String, enum: ['active', 'inactive', 'warning'], required: true },
    timestamp: { type: Date, default: Date.now, index: true },
    metadata: {
      battery: Number,
      signal: Number,
      temperature: Number,
    },
  },
  { versionKey: false }
);

// Index để query lịch sử nhanh
deviceHistorySchema.index({ timestamp: 1 }, { expireAfterSeconds: 604800 });
deviceHistorySchema.index({ deviceId: 1, timestamp: -1 });

const DeviceHistory = mongoose.model('DeviceHistory', deviceHistorySchema);

module.exports = DeviceHistory;