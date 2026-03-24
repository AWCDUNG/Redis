require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const { connectRedis, redisClient } = require('./config/redis');
const { startFlushService } = require('./service/flushService');
const Device = require('./model/Device');
const deviceRoutes = require('./router/deviceRoutes');
const authRoutes = require('./router/authRoutes');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

// Routes
app.use('/api/auth', authRoutes);    // Đăng ký / đăng nhập / OTP
app.use('/api/device', deviceRoutes);

// Health check — kiểm tra thực sự cả Redis lẫn MongoDB
app.get('/health', async (req, res) => {
  try {
    // Ping Redis
    await redisClient.ping();
    const redisOk = true;

    // Kiểm tra MongoDB readyState: 1 = connected
    const mongoOk = mongoose.connection.readyState === 1;

    const status = redisOk && mongoOk ? 'ok' : 'degraded';
    const httpCode = status === 'ok' ? 200 : 503;

    return res.status(httpCode).json({
      status,
      redis: redisOk ? 'up' : 'down',
      mongo: mongoOk ? 'up' : 'down',
      uptime: Math.floor(process.uptime()) + 's',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return res.status(503).json({ status: 'error', message: err.message });
  }
});


// Dọn dẹp dữ liệu cũ và đảm bảo unique index
const cleanupAndSetupIndexes = async () => {
  try {
    const collections = await mongoose.connection.db.listCollections({ name: 'devices' }).toArray();

    if (collections.length > 0) {
      // Kiểm tra unique index đã có chưa
      const indexes = await mongoose.connection.collection('devices').indexes();
      const hasUniqueDeviceId = indexes.some(
        (idx) => idx.key?.deviceId === 1 && idx.unique === true
      );

      if (!hasUniqueDeviceId) {
        console.log('🔧 Phát hiện collection cũ không có unique index → drop collection...');
        await mongoose.connection.collection('devices').drop();
        console.log('✅ Đã drop collection devices');

        // Flush Redis queue để tránh dữ liệu cũ
        await redisClient.del('device:status:queue');
        console.log('✅ Đã flush Redis queue');
      }
    }

    // Đảm bảo indexes đúng với schema
    await Device.syncIndexes();
    console.log('✅ Indexes đã đồng bộ (deviceId unique)');
  } catch (err) {
    console.error('❌ Cleanup error:', err.message);
  }
};

const startServer = async () => {
  await connectDB();
  await connectRedis();
  await cleanupAndSetupIndexes();
  startFlushService();

  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`🚀 Server chạy tại http://localhost:${PORT}`);
  });
};

startServer();