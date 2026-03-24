const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      maxPoolSize: 20,              // tối đa 20 kết nối đồng thời (default: 5)
      serverSelectionTimeoutMS: 5000, // timeout nếu không connect được sau 5s
      socketTimeoutMS: 45000,       // timeout cho mỗi query
    });
    console.log('✅ MongoDB connected');
  } catch (err) {
    console.error('❌ MongoDB error:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;