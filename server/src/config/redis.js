const redis = require('redis');

const redisClient = redis.createClient({
  socket: {
    host: process.env.REDIS_HOST || '127.0.0.1',
    port: parseInt(process.env.REDIS_PORT) || 6379,
  },
});

redisClient.on('error', (err) => console.error('❌ Redis error:', err));
redisClient.on('connect', () => console.log('✅ Redis connected'));

const connectRedis = async () => {
  await redisClient.connect();

  // Tắt chế độ block-writes khi RDB snapshot thất bại
  // Mặc định Redis sẽ từ chối mọi write nếu không lưu được snapshot → gây MISCONF error
  await redisClient.configSet('stop-writes-on-bgsave-error', 'no');
  console.log('✅ Redis: stop-writes-on-bgsave-error = no');
};

module.exports = { redisClient, connectRedis };