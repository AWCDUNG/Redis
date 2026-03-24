const mongoose = require('mongoose');

const deviceSchema = new mongoose.Schema(
  {
    deviceId: {
      type: String,
      required: true,
      unique: true,
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'warning'],
      required: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
    metadata: {
      battery: Number,    // % pin
      signal: Number,     // % tín hiệu
      temperature: Number // nhiệt độ
    },
  },
  { versionKey: false }
);

const Device = mongoose.model('Device', deviceSchema);

module.exports = Device;