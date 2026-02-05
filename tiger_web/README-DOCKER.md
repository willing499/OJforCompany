# Docker 部署指南

## 项目结构

```
.
├── app/                    # 应用源代码目录
│   ├── components/        # React 组件
│   ├── pages/             # 页面组件
│   ├── public/            # 静态资源（图片、UserGuide等）
│   ├── router/            # 路由配置
│   ├── package.json       # 依赖配置
│   └── vite.config.ts     # Vite 配置
├── Dockerfile             # Docker 构建文件
├── docker-compose.yml     # Docker Compose 配置
└── .dockerignore          # Docker 忽略文件
```

## 快速开始

### 1. 使用 Docker Compose（推荐）

```bash
# 构建并启动容器
docker-compose up --build

# 后台运行
docker-compose up -d --build

# 查看日志
docker-compose logs -f

# 停止容器
docker-compose down
```

### 2. 使用 Docker 命令

```bash
# 构建镜像
docker build -t tiger-web .

# 运行容器
docker run -d -p 3000:80 --name tiger-web tiger-web

# 停止容器
docker stop tiger-web

# 删除容器
docker rm tiger-web
```

## 访问应用

启动成功后，在浏览器中访问：
- http://localhost:3000

## 配置说明

### 端口配置

默认端口映射：`3000:80`
- 主机端口：3000
- 容器端口：80

如需修改端口，编辑 `docker-compose.yml` 中的 `ports` 配置：
```yaml
ports:
  - "8080:80"  # 改为 8080 端口
```

### 环境变量

如需添加环境变量，可以在 `docker-compose.yml` 中添加：
```yaml
services:
  web:
    environment:
      - NODE_ENV=production
```

### 数据卷挂载

如需挂载静态资源目录，取消注释 `docker-compose.yml` 中的 volumes 配置：
```yaml
volumes:
  - ./app/public/image:/usr/share/nginx/html/image:ro
```

## 构建优化

### 多阶段构建

Dockerfile 使用多阶段构建：
1. **构建阶段**：使用 Node.js 构建 React 应用
2. **运行阶段**：使用 Nginx 服务静态文件

这样可以减小最终镜像大小。

### 缓存优化

构建时会缓存 `package.json` 和 `package-lock.json`，只有在依赖变更时才会重新安装。

## 故障排查

### 查看容器日志
```bash
docker-compose logs web
```

### 进入容器调试
```bash
docker-compose exec web sh
```

### 重新构建
```bash
docker-compose build --no-cache
docker-compose up -d
```

## 生产环境部署

### 1. 构建生产镜像
```bash
docker-compose build
```

### 2. 推送到镜像仓库（可选）
```bash
docker tag tiger-web:latest your-registry/tiger-web:latest
docker push your-registry/tiger-web:latest
```

### 3. 在生产服务器上运行
```bash
docker-compose up -d
```

## 注意事项

1. 确保 `app/` 目录下所有文件完整
2. 确保 `app/public/image/` 目录包含所有图片资源
3. 构建前建议先本地测试：`cd app && npm run build`
4. 首次构建可能需要较长时间（下载依赖）


