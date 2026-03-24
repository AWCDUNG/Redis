require('dotenv').config({ path: '../.env' });

const TOTAL_DEVICES = 10000;
const DEVICES_PER_BATCH = 100;
const INTERVAL_MS = 2000;

const API_URL = 'http://localhost:3000/api/device/status/batch';

const STATUSES = ['active', 'active', 'active', 'inactive', 'warning'];

let currentDevice = 1;
let cycle = 1;

const getRandomStatus = () =>
  STATUSES[Math.floor(Math.random() * STATUSES.length)];

const getRandomInt = (min, max) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const buildPayload = (deviceId) => ({
  deviceId: `DEVICE_${String(deviceId).padStart(5, '0')}`,
  status: getRandomStatus(),
  metadata: {
    battery: getRandomInt(10, 100),
    signal: getRandomInt(0, 100),
    temperature: getRandomInt(20, 80),
  },
});

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const sendBatch = async () => {
  const batch = [];
  const startDevice = currentDevice;

  for (let i = 0; i < DEVICES_PER_BATCH; i++) {
    batch.push(buildPayload(currentDevice));
    currentDevice++;
    if (currentDevice > TOTAL_DEVICES) {
      currentDevice = 1;
      cycle++;
    }
  }

  const MAX_RETRIES = 3;
  let attempt = 0;

  while (attempt < MAX_RETRIES) {
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ devices: batch }),
      });

      if (res.status === 429) {
        // Server đang quá tải (back-pressure) — chờ lâu hơn rồi retry
        console.warn(`⚠️ Server quá tải (429) — chờ 3s rồi retry...`);
        await sleep(3000);
        attempt++;
        continue;
      }

      if (!res.ok) {
        console.error(`❌ Batch lỗi: HTTP ${res.status}`);
        return;
      }

      const endDevice =
        startDevice + DEVICES_PER_BATCH - 1 > TOTAL_DEVICES
          ? TOTAL_DEVICES
          : startDevice + DEVICES_PER_BATCH - 1;

      console.log(
        `📡 Cycle ${cycle} | Devices ${startDevice} → ${endDevice} | ${new Date().toLocaleTimeString()}`
      );
      return; // Thành công, thoát vòng lặp

    } catch (err) {
      attempt++;
      if (attempt >= MAX_RETRIES) {
        console.error(`❌ Batch thất bại sau ${MAX_RETRIES} lần thử:`, err.message);
        return;
      }
      const delay = 500 * Math.pow(2, attempt); // 1s, 2s, 4s
      console.warn(`⚠️ Lần ${attempt}/${MAX_RETRIES} lỗi — retry sau ${delay}ms`);
      await sleep(delay);
    }
  }
};


console.log(`
🤖 IoT Simulator Started
Devices: ${TOTAL_DEVICES}
Batch size: ${DEVICES_PER_BATCH}
Interval: ${INTERVAL_MS} ms
Endpoint: ${API_URL}
`);

setInterval(sendBatch, INTERVAL_MS);