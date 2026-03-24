# ==========================================
# Dockerfile cho Backend (Express.js Server)
# ==========================================

# Bước 1: Chọn "nền tảng" - dùng Node.js phiên bản 20 nhỏ gọn
FROM node:20-alpine

# Bước 2: Tạo thư mục làm việc bên trong container
WORKDIR /app

# Bước 3: Copy file package.json vào trước (để tận dụng cache của Docker)
COPY package.json package-lock.json ./

# Bước 4: Cài đặt dependencies
RUN npm install --omit=dev

# Bước 5: Copy toàn bộ source code vào container
COPY src/ ./src/

# Bước 6: Khai báo port mà server sẽ lắng nghe
EXPOSE 3000

# Bước 7: Lệnh chạy khi container khởi động
CMD ["node", "src/server.js"]
