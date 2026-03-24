const express = require('express');
const router = express.Router();
const {
  receiveStatus,
  receiveStatusBatch,
  getQueueLength,
  getAllDevices,
  getDeviceById,
  getStats,
} = require('../controller/deviceController');

router.post('/status', receiveStatus);              // Nhận 1 status
router.post('/status/batch', receiveStatusBatch);   // Nhận batch status (từ Simulator)
router.get('/queue-length', getQueueLength);        // Xem Redis queue
router.get('/stats', getStats);                     // Thống kê tổng quan
router.get('/all', getAllDevices);                   // Lấy tất cả (phân trang + filter + search)
router.get('/:deviceId', getDeviceById);            // Lấy 1 thiết bị cụ thể

module.exports = router;