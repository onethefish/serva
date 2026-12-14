# syntax=docker/dockerfile:1
# ============================================================
# 管理前端镜像：Vite 构建产物 + nginx 托管 + /api 反向代理到后端
# 构建上下文为 admin-ui/ 目录（docker build -f admin-ui/Dockerfile admin-ui）。
# ============================================================

# ---- Stage 1: Build ----
FROM node:22-alpine AS builder

RUN npm install -g pnpm@10

WORKDIR /build
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,target=/pnpm-store \
    pnpm install --frozen-lockfile --store-dir=/pnpm-store

COPY . .
RUN pnpm build

# ---- Stage 2: Runtime ----
FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /build/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
