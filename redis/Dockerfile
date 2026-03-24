# ==========================================
# Dockerfile cho Frontend (React + Vite)
# ==========================================
# Dùng kỹ thuật "multi-stage build":
# - Stage 1: Build React app thành file tĩnh (HTML/CSS/JS)
# - Stage 2: Dùng Nginx để serve các file tĩnh đó (nhẹ hơn rất nhiều)

# ---- Stage 1: Build ----
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files trước
COPY package.json package-lock.json ./

# Cài dependencies
RUN npm install

# Copy toàn bộ source code
COPY . .

# Build ra thư mục dist/
RUN npm run build

# ---- Stage 2: Serve ----
FROM nginx:alpine

# Copy file build từ stage 1 vào thư mục nginx phục vụ
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy cấu hình nginx custom (để React Router hoạt động)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
