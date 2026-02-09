# GOJ Backend API 参考文档

本文档供前端开发参考，API 基础路径为 `/api`。

## 通用说明

### 响应格式
所有接口（除特殊说明外）均返回如下 JSON 格式：
```json
{
  "code": 200,      // 状态码 (200=成功, 其他=失败)
  "message": "...", // 提示信息
  "data": { ... }   // 业务数据 (可能为 null)
}
```

### 认证方式
大多数接口需要在请求头中携带 JWT Token：
```
Authorization: Bearer <your_token_here>
```

---

## 1. 认证 (Auth)

### 登录
*   **POST** `/auth/login`
*   **参数**:
    ```json
    {
      "account": "username_or_email",
      "password": "your_password"
    }
    ```
*   **响应**: 返回 token 和用户信息。

### 注册
*   **POST** `/auth/register`
*   **参数**:
    ```json
    {
      "username": "...",
      "email": "...",
      "password": "..."
    }
    ```

---

## 2. 用户 (User)

### 获取当前用户信息
*   **GET** `/user/profile`
*   **响应**: 包含 ID, Username, Email, Role, Score, Accepted, Submitted, Avatar 等字段。

### 更新个人资料
*   **PUT** `/user/profile`
*   **参数**:
    ```json
    {
      "email": "new@email.com", //可选
      "bio": "新的个人简介"      //可选
    }
    ```

### 修改密码
*   **PUT** `/user/password`
*   **参数**:
    ```json
    {
      "oldPassword": "...",
      "newPassword": "..."
    }
    ```

### 上传头像
*   **POST** `/user/avatar`
*   **Content-Type**: `multipart/form-data`
*   **参数**: `avatar` (文件)

### 获取指定用户公开信息
*   **GET** `/users/profile/:username`

### 获取指定用户的详细记录
*   **GET** `/users/:username/submissions` (提交记录)
*   **GET** `/users/:username/solved-problems` (已解决题目)
*   **GET** `/users/:username/contests` (参加的比赛)

---

## 3. 题目 (Problems)

### 获取题目列表
*   **GET** `/problems`
*   **Query 参数**:
    *   `page`: 页码 (默认 1)
    *   `pageSize`: 每页数量 (默认 20)
    *   `search`: 搜索关键词
    *   `difficulty`: 难度 (1-5)
    *   `language`: 语言筛选
    *   `sortBy`: 排序字段 (默认 id)
    *   `sortOrder`: asc/desc

### 获取题目详情
*   **GET** `/problems/:id`
*   **说明**: 普通用户只能获取公开或自己创建的题目。

### [管理员] 新增题目
*   **POST** `/problems/add`
*   **参数**:
    ```json
    {
      "title": "...",
      "content": "...",
      "difficulty": 1,
      "timeLimit": 1000,
      "memoryLimit": 128,
      "languages": ["c", "cpp", "go"],
      "role": "public", // 或 "admin"
      "tags": ["dp", "math"],
      "useSPJ": false,
      "spjCode": "" // 如果 useSPJ=true
    }
    ```

---

## 4. 提交 (Submissions)

### 提交代码
*   **POST** `/submit`
*   **参数**:
    ```json
    {
      "problemId": "10001",
      "language": "cpp",
      "code": "#include...",
      "contestId": "" // 如果是比赛提交
    }
    ```

### 获取提交列表
*   **GET** `/submissions`
*   **Query 参数**:
    *   `page`, `pageSize`
    *   `problemID`: 筛选题目
    *   `username`: 筛选用户
    *   `status`: 筛选结果 (Accepted, WA, etc.)
    *   `language`: 筛选语言

### 获取提交详情
*   **GET** `/submission/:ID`
*   **说明**: 包含代码、编译信息、详细判题点结果。

---

## 5. 比赛 (Contests)

### 获取比赛列表
*   **GET** `/contests`
*   **Query 参数**: `search`, `status` (running/ended/not_started)

### 获取比赛详情
*   **GET** `/contests/:id`

### 获取比赛题目列表
*   **GET** `/contests/problems/:contestId`

### 获取比赛中的特定题目
*   **GET** `/contests/problem/:contestId/:problemId`

### 进入比赛 (开始计时)
*   **POST** `/contests/:id/enter`
*   **说明**: 对于有时长限制的比赛，调用此接口开始倒计时。

### 交卷
*   **POST** `/contests/:id/finish`

### [管理员] 创建比赛
*   **POST** `/contests`
*   **参数**:
    ```json
    {
      "title": "...",
      "description": "...",
      "startTime": "2023-01-01T00:00:00Z",
      "endTime": "...",
      "role": "public", // 或 private
      "problems": ["1001", "1002"],
      "duration": 120 // 分钟，0表示无限制
    }
    ```

### 获取比赛榜单
*   **GET** `/contests/:id/rank`
*   **GET** `/contests/:id/rank/export` (导出 Excel)

---

## 6. 管理后台 (Admin)

所有 Admin 接口路径前缀为 `/api/admin`，且需要管理员权限。

### 用户管理
*   **GET** `/admin/users`: 用户列表
*   **PUT** `/admin/users/:id/role`: 修改角色 (user/admin)
*   **POST** `/admin/candidates`: 添加候选人 (面试/招聘模式)
*   **POST** `/admin/exam-permissions`: 授予考试权限

### 题目管理
*   **GET** `/admin/problems`: 后台题目列表
*   **PUT** `/admin/problems/:id`: 更新题目
*   **DELETE** `/admin/problems/:id`: 删除题目
*   **POST** `/admin/problems/import`: 导入题目 (FPS/QDUOJ 格式)
*   **POST** `/admin/problems/export-batch`: 批量导出

### 题目数据 (测试用例)
*   **GET** `/admin/problem/data/:id`: 获取测试文件列表
*   **POST** `/admin/problem/data/upload`: 上传 .in/.out 文件
*   **DELETE** `/admin/problem/data/:id/batch`: 批量删除

### 系统管理
*   **GET** `/admin/stats`: 系统统计数据
*   **GET** `/api/website/settings`: 获取网站配置 (公开)
*   **POST** `/admin/website/settings`: 更新配置

---

## 7. 其他

### WebSocket (实时评测通知)
*   **GET** `/api/ws`
*   **说明**: 需要携带 Token。用于接收判题状态更新。

### 排行榜
*   **GET** `/rank`
*   **Query 参数**: `type` (ac/rating)

### 判题机状态
*   **GET** `/judge/status`
