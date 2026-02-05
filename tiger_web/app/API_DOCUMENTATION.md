# 后端 API 接口文档

## 认证相关 API

### 基础 URL
```
开发环境: http://localhost:8000/api
生产环境: 通过环境变量 VITE_API_BASE_URL 配置
```

### 1. 用户登录

**接口**: `POST /api/auth/login`

**请求体**:
```json
{
  "phone": "13800138000",
  "password": "your_password"
}
```

**响应**:
```json
{
  "success": true,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "refresh_token_here",
    "user": {
      "id": "user_123",
      "phone": "13800138000",
      "name": "张三",
      "email": "zhangsan@example.com",
      "currentStage": 1
    }
  }
}
```

**错误响应**:
```json
{
  "success": false,
  "message": "手机号或密码错误",
  "code": "INVALID_PASSWORD"
}
```

---

### 2. 用户注册

**接口**: `POST /api/auth/register`

**请求体**:
```json
{
  "phone": "13800138000",
  "password": "your_password"
}
```

**响应**: 同登录接口

**错误响应**:
```json
{
  "success": false,
  "message": "该手机号已被注册",
  "code": "PHONE_EXISTS"
}
```

---

### 3. 获取当前用户信息

**接口**: `GET /api/auth/me`

**请求头**:
```
Authorization: Bearer {token}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "id": "user_123",
    "phone": "13800138000",
    "name": "张三",
    "email": "zhangsan@example.com",
    "currentStage": 1
  }
}
```

**错误响应** (401 Unauthorized):
```json
{
  "success": false,
  "message": "Token 已过期",
  "code": "TOKEN_EXPIRED"
}
```

---

## 联系表单 API

### 1. 提交联系表单

**接口**: `POST /api/contact`

**请求体**:
```json
{
  "name": "张三",
  "email": "zhangsan@example.com",
  "phone": "13800138000",
  "company": "某某公司",
  "message": "我们希望了解产品方案。"
}
```

**响应**:
```json
{
  "success": true,
  "message": "提交成功"
}
```

**错误响应**:
```json
{
  "success": false,
  "message": "请完整填写信息"
}
```

---

### 2. 获取联系表单记录（管理端）

**接口**: `GET /api/admin/contacts`

**响应**:
```json
{
  "success": true,
  "data": [
    {
      "id": "contact_...",
      "name": "张三",
      "email": "zhangsan@example.com",
      "phone": "13800138000",
      "company": "某某公司",
      "message": "我们希望了解产品方案。",
      "ip": "::1",
      "time": "2026-01-20T02:01:00.000Z"
    }
  ]
}
```

---

## 数据字段说明

### currentStage (求职进度阶段)
- `0`: 在线投递
- `1`: 笔试/初试
- `2`: 复试/终审
- `3`: 录用通知
- `4`: 正式入职

---

## 环境变量配置

在项目根目录创建 `.env` 文件：

```env
# 后端 API 基础 URL
VITE_API_BASE_URL=http://localhost:8000/api
```

---

## 后端实现示例 (Node.js/Express)

```javascript
// 用户注册
app.post('/api/auth/register', async (req, res) => {
  const { phone, password } = req.body;

  if (!/^1[3-9]\d{9}$/.test(phone)) {
    return res.status(400).json({ success: false, message: '手机号格式不正确' });
  }
  if (!password || password.length < 6) {
    return res.status(400).json({ success: false, message: '密码至少 6 位' });
  }

  let user = await User.findOne({ phone });
  if (user) {
    return res.status(400).json({ success: false, message: '该手机号已被注册' });
  }

  user = await User.create({ phone, passwordHash: hashPassword(password), currentStage: 0 });

  const token = jwt.sign(
    { userId: user.id, phone: user.phone },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.json({
    success: true,
    message: '注册成功',
    data: {
      token,
      user: {
        id: user.id,
        phone: user.phone,
        name: user.name,
        email: user.email,
        currentStage: user.currentStage
      }
    }
  });
});

// 用户登录
app.post('/api/auth/login', async (req, res) => {
  const { phone, password } = req.body;

  if (!/^1[3-9]\d{9}$/.test(phone)) {
    return res.status(400).json({ success: false, message: '手机号格式不正确' });
  }

  const user = await User.findOne({ phone });
  if (!user || !verifyPassword(user.passwordHash, password)) {
    return res.status(400).json({ success: false, message: '手机号或密码错误' });
  }

  const token = jwt.sign(
    { userId: user.id, phone: user.phone },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.json({
    success: true,
    message: '登录成功',
    data: {
      token,
      user: {
        id: user.id,
        phone: user.phone,
        name: user.name,
        email: user.email,
        currentStage: user.currentStage
      }
    }
  });
});
```

---

## 注意事项

1. **安全性**:
   - 密码应进行强度校验与加密存储
   - Token 应该设置合理的过期时间
   - 使用 HTTPS 传输敏感信息

2. **错误处理**:
   - 所有接口都应该返回统一的错误格式
   - 前端会根据 `success` 字段判断请求是否成功

3. **Token 存储**:
   - 前端将 token 存储在 localStorage
   - 每次请求需要在请求头中携带: `Authorization: Bearer {token}`

4. **CORS 配置**:
   - 后端需要配置 CORS，允许前端域名访问
