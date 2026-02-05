# 本地运行指南

## 前置要求

- Node.js 18+ 
- npm 或 yarn

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 启动开发服务器

```bash
npm run dev
```

应用将在 `http://localhost:3000` 上运行

### 3. 构建生产版本

```bash
npm run build
```

构建产物将在 `dist` 目录中

### 4. 预览生产构建

```bash
npm run preview
```

## 常用命令

```bash
# 安装依赖
npm install

# 开发模式（热重载）
npm run dev

# 构建生产版本
npm run build

# 预览生产构建
npm run preview
```

## 环境变量（可选）

如果需要使用 GEMINI_API_KEY，创建 `.env` 文件：

```env
GEMINI_API_KEY=your_api_key_here
```

## 故障排查

### 端口被占用

如果 3000 端口被占用，可以修改 `vite.config.ts` 中的端口：

```typescript
server: {
  port: 3001,  // 改为其他端口
  host: '0.0.0.0',
}
```

### 依赖安装失败

```bash
# 清除缓存并重新安装
rm -rf node_modules package-lock.json
npm install
```

### 构建失败

```bash
# 清除构建缓存
rm -rf dist
npm run build
```

