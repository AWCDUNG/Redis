# ==========================================
# Dockerfile cho Simulator (IoT Device Simulator)
# ==========================================

FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json ./

# Cài dependencies (không cần devDependencies khi chạy production)
RUN npm install --omit=dev

COPY src/ ./src/

# Simulator không cần expose port (nó chỉ gửi dữ liệu đi, không nhận)
CMD ["node", "src/server.js"]
