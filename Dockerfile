# 阶段1: 构建前端
FROM node:18-alpine AS builder

WORKDIR /app

# 复制 package 文件并安装依赖
COPY package*.json ./
RUN npm install

# 复制源代码并构建
COPY . .
RUN npm run build

# 阶段2: 生产环境
FROM node:18-alpine

WORKDIR /app

# 只复制必要的文件
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server ./server
COPY --from=builder /app/package*.json ./

# 只安装生产依赖
RUN npm install --production

# 暴露端口
EXPOSE 3000

# 启动服务
CMD ["node", "server/index.js"]

