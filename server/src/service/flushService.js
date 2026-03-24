require('dotenv').config();
const { redisClient } = require('../config/redis');
const Device = require('../model/Device');
const DeviceHistory = require('../model/DeviceHistory');

const REDIS_QUEUE_KEY = 'device:status:queue';
const FLUSH_INTERVAL_MS = parseInt(process.env.FLUSH_INTERVAL_MS) || 5000;
const FLUSH_BATCH_SIZE = parseInt(process.env.FLUSH_BATCH_SIZE) || 500;

// Lua script: LRANGE + LTRIM trong 1 lệnh atomic — hoạt động mọi phiên bản Redis
// Đảm bảo không có race condition dù nhiều process chạy đồng thời
const LUA_POP_BATCH = `
  local items = redis.call('LRANGE', KEYS[1], 0, ARGV[1] - 1)
  if #items > 0 then
    redis.call('LTRIM', KEYS[1], ARGV[1], -1)
  end
  return items
`;

// Lock tránh 2 flush chạy đồng thời (khi MongoDB chậm hơn interval)
let isFlushing = false;

const flushToMongo = async () => {
  if (isFlushing) {
    console.warn('⚠️ [FlushService] Flush trước chưa xong, bỏ qua lần này');
    return;
  }
  isFlushing = true;

  try {
    const queueLength = await redisClient.lLen(REDIS_QUEUE_KEY);
    console.log(`📊 Redis queue hiện có: ${queueLength} items`);

    if (queueLength === 0) {
      console.log('😴 Không có gì để flush');
      return;
    }

    const batchSize = Math.min(queueLength, FLUSH_BATCH_SIZE);

    // ✅ Lua script chạy ATOMIC trên Redis server — tương thích mọi phiên bản Redis
    // LRANGE + LTRIM trong 1 transaction, không thể bị interrupt bởi lệnh khác
    const items = await redisClient.eval(LUA_POP_BATCH, {
      keys: [REDIS_QUEUE_KEY],
      arguments: [String(batchSize)],
    });

    if (!items || items.length === 0) return;


    const docs = items
      .map((item) => {
        try { return JSON.parse(item); }
        catch { return null; }
      })
      .filter(Boolean);

    if (docs.length === 0) return;

    // Lấy status hiện tại của tất cả devices trong batch từ MongoDB
    // để chỉ ghi history khi status THỰC SỰ thay đổi
    const deviceIds = docs.map((d) => d.deviceId);
    const existingDevices = await Device.find(
      { deviceId: { $in: deviceIds } },
      { deviceId: 1, status: 1, _id: 0 }
    ).lean();

    // Map: deviceId → status hiện tại trong DB
    const currentStatusMap = new Map(
      existingDevices.map((d) => [d.deviceId, d.status])
    );

    // Chỉ ghi history khi:
    //   1. Device chưa có trong DB (thiết bị mới) → luôn ghi
    //   2. Status khác với DB hiện tại → có sự thay đổi
    const historyDocs = docs.filter((doc) => {
      const prevStatus = currentStatusMap.get(doc.deviceId);
      return prevStatus === undefined || prevStatus !== doc.status;
    });

    // Ghi song song 2 collection
    const [bulkResult] = await Promise.all([

      // Collection 1 — devices: upsert tất cả (luôn cập nhật status mới nhất)
      Device.bulkWrite(
        docs.map((doc) => ({
          updateOne: {
            filter: { deviceId: doc.deviceId },
            update: {
              $set: {
                status: doc.status,
                timestamp: doc.timestamp,
                metadata: doc.metadata,
              },
            },
            upsert: true,
          },
        })),
        { ordered: false }
      ),

      // Collection 2 — device_history: chỉ ghi khi status đổi
      historyDocs.length > 0
        ? DeviceHistory.insertMany(historyDocs, { ordered: false })
        : Promise.resolve([]),
    ]);

    console.log(
      `✅ [FlushService] devices: mới ${bulkResult.upsertedCount} | cập nhật ${bulkResult.modifiedCount}` +
      ` | history: +${historyDocs.length}/${docs.length} (${docs.length - historyDocs.length} giữ nguyên status)`
    );
  } catch (err) {
    console.error('❌ [FlushService] Error:', err.message);
  } finally {
    // Luôn giải phóng lock dù thành công hay lỗi
    isFlushing = false;
  }
};

const startFlushService = () => {
  console.log(`🔄 FlushService started — interval: ${FLUSH_INTERVAL_MS}ms | batch: ${FLUSH_BATCH_SIZE}`);
  setInterval(flushToMongo, FLUSH_INTERVAL_MS);
};

module.exports = { startFlushService };