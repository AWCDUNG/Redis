const { redisClient } = require('../config/redis');
const Device = require('../model/Device');
const DeviceHistory = require('../model/DeviceHistory');

const REDIS_QUEUE_KEY = 'device:status:queue';
const MAX_QUEUE_SIZE = 50000; // back-pressure: tránh Redis tràn bộ nhớ

// Nhận status từ 1 thiết bị → đẩy vào Redis List
const receiveStatus = async (req, res) => {
  try {
    const { deviceId, status, metadata } = req.body;

    if (!deviceId || !status) {
      return res.status(400).json({ error: 'deviceId và status là bắt buộc' });
    }

    const validStatuses = ['active', 'inactive', 'warning'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'status không hợp lệ' });
    }

    const payload = JSON.stringify({
      deviceId,
      status,
      timestamp: new Date().toISOString(),
      metadata: metadata || {},
    });

    await redisClient.rPush(REDIS_QUEUE_KEY, payload);

    return res.status(200).json({ success: true, message: 'Đã nhận trạng thái' });
  } catch (err) {
    console.error('❌ receiveStatus error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Nhận batch status từ Simulator → đẩy tất cả vào Redis List 1 lần
const receiveStatusBatch = async (req, res) => {
  try {
    const { devices } = req.body;

    if (!Array.isArray(devices) || devices.length === 0) {
      return res.status(400).json({ error: 'devices phải là mảng không rỗng' });
    }

    // Back-pressure: kiểm tra queue chưa tràn trước khi nhận dữ liệu mới
    const queueLen = await redisClient.lLen(REDIS_QUEUE_KEY);
    if (queueLen >= MAX_QUEUE_SIZE) {
      console.warn(`⚠️ Redis queue đầy (${queueLen} items) — từ chối batch`);
      return res.status(429).json({
        error: 'Server đang quá tải, queue đầy. Thử lại sau.',
        queueLength: queueLen,
      });
    }

    const validStatuses = ['active', 'inactive', 'warning'];
    const now = new Date().toISOString();

    const payloads = devices
      .filter((d) => d.deviceId && validStatuses.includes(d.status))
      .map((d) =>
        JSON.stringify({
          deviceId: d.deviceId,
          status: d.status,
          timestamp: now,
          metadata: d.metadata || {},
        })
      );

    if (payloads.length === 0) {
      return res.status(400).json({ error: 'Không có device hợp lệ' });
    }

    // RPUSH tất cả cùng lúc — atomic & hiệu quả
    await redisClient.rPush(REDIS_QUEUE_KEY, payloads);

    return res.status(200).json({
      success: true,
      received: payloads.length,
      message: `Đã nhận ${payloads.length} trạng thái`,
    });
  } catch (err) {
    console.error('❌ receiveStatusBatch error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Xem số lượng item đang chờ trong Redis
const getQueueLength = async (req, res) => {
  try {
    const length = await redisClient.lLen(REDIS_QUEUE_KEY);
    return res.status(200).json({ queueLength: length });
  } catch (err) {
    return res.status(500).json({ error: 'Server error' });
  }
};

// Lấy tất cả devices (phân trang + filter + search)
const getAllDevices = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const filter = {};

    // Lọc theo status
    if (req.query.status) {
      filter.status = req.query.status;
    }

    // Tìm kiếm theo deviceId — dùng prefix regex để MongoDB dùng được index
    if (req.query.search) {
      // Escape ký tự đặc biệt trong regex
      const escaped = req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.deviceId = { $regex: `^${escaped}` }; // prefix match, có thể dùng index
    }

    const [devices, total] = await Promise.all([
      Device.find(filter)
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(limit),
      Device.countDocuments(filter),
    ]);

    return res.status(200).json({
      total,
      page,
      totalPages: Math.ceil(total / limit),
      data: devices,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// Lấy chi tiết 1 thiết bị cụ thể
const getDeviceById = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const limit = parseInt(req.query.limit) || 20;

    // Lấy status hiện tại từ collection devices
    const device = await Device.findOne({ deviceId });
    if (!device) {
      return res.status(404).json({ error: `Không tìm thấy thiết bị ${deviceId}` });
    }

    // Lấy lịch sử từ collection device_history
    const history = await DeviceHistory.find({ deviceId })
      .sort({ timestamp: -1 })
      .limit(limit);

    return res.status(200).json({
      deviceId,
      latestStatus: device.status,
      metadata: device.metadata,
      lastSeen: device.timestamp,
      total: history.length,
      history,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// Thống kê số thiết bị theo status
const getStats = async (req, res) => {
  try {
    const stats = await Device.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const result = { active: 0, inactive: 0, warning: 0, total: 0 };
    stats.forEach(({ _id, count }) => {
      result[_id] = count;
      result.total += count;
    });

    return res.status(200).json(result);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

module.exports = {
  receiveStatus,
  receiveStatusBatch,
  getQueueLength,
  getAllDevices,
  getDeviceById,
  getStats,
};