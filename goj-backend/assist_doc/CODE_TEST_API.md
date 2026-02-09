# 代码测试和提交API需求文档

本文档说明前端编程题在线测试和提交功能所需的后端API接口。

## 1. 获取提交详情接口（已存在，可能需要增强）

**接口路径**: `GET /api/submission/:id`

**请求头**:
```
Authorization: Bearer {token}
```

**响应格式**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": "submission_id",
    "problemId": "problem_id",
    "userId": "user_id",
    "language": "cpp",
    "code": "...",
    "status": "Accepted",  // 可选值: Pending, Judging, Accepted, Wrong Answer, Time Limit Exceeded, Memory Limit Exceeded, Runtime Error, Compile Error, System Error
    "score": 100,
    "totalTime": 123,
    "maxMemory": 4096,
    "createdAt": "2024-01-01T00:00:00Z",
    "testcases": [  // 测试点详情
      {
        "id": 1,
        "status": "Accepted",
        "time": 12,
        "memory": 1024,
        "error": null
      },
      {
        "id": 2,
        "status": "Wrong Answer",
        "time": 15,
        "memory": 1536,
        "error": "Expected: 5, Got: 4"
      }
    ],
    "compileError": null,  // 编译错误信息（如果有）
    "error": null  // 运行错误信息（如果有）
  }
}
```

**说明**:
- 前端会轮询此接口获取提交状态
- 当 `status` 为 `Pending` 或 `Judging` 时，前端会每秒轮询一次
- 最多轮询30次（30秒），超时后提示用户稍后查看

---

## 2. 运行测试样例接口（需要新建）

**接口路径**: `POST /api/run`

**请求头**:
```
Authorization: Bearer {token}
Content-Type: application/json
```

**请求体**:
```json
{
  "problemId": "problem_id",
  "language": "cpp",
  "code": "...",
  "input": "1 2\n3 4\n"  // 用户输入的测试数据
}
```

**响应格式**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "output": "3\n7\n",  // 程序输出
    "time": 12,  // 运行时间（毫秒）
    "memory": 1024,  // 内存使用（KB）
    "error": null  // 如果有错误，返回错误信息
  }
}
```

**错误响应**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "output": null,
    "time": 0,
    "memory": 0,
    "error": "Runtime Error: Segmentation fault"  // 或 "Compile Error: ..."
  }
}
```

**说明**:
- 此接口用于运行用户自定义的测试样例
- 不会保存提交记录
- 需要设置资源限制（时间、内存）防止滥用
- 建议增加频率限制（如每分钟最多10次）

---

## 3. 代码提交接口（已存在，确认返回格式）

**接口路径**: `POST /api/submit`

**请求头**:
```
Authorization: Bearer {token}
Content-Type: application/json
```

**请求体**:
```json
{
  "problemId": "problem_id",
  "contestId": "contest_id",  // 可选，比赛提交时需要
  "language": "cpp",
  "code": "..."
}
```

**响应格式**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": "submission_id"  // 返回提交ID，用于后续查询
  }
}
```

**说明**:
- 前端提交后会立即调用 `/api/submission/:id` 轮询结果
- 不再打开新窗口，结果直接显示在编辑器下方的折叠栏中

---

## 后端实现建议

### 1. 运行测试样例的安全考虑

运行用户代码需要严格的安全措施：

- **沙箱环境**: 使用 Docker 容器或虚拟机隔离运行环境
- **资源限制**: 
  - 运行时间限制：2-5秒
  - 内存限制：256MB
  - 输出大小限制：1MB
- **频率限制**: 每个用户每分钟最多10次测试
- **代码大小限制**: 最大64KB

### 2. 测试功能实现流程

```
1. 接收测试请求
2. 验证用户权限和频率限制
3. 创建临时评测任务
4. 在沙箱中编译代码
5. 如果编译失败，返回编译错误
6. 如果编译成功，使用用户输入运行程序
7. 捕获标准输出和错误
8. 返回运行结果
9. 清理临时文件
```

### 3. 可参考的评测逻辑

可以复用现有的判题系统代码，主要区别：

- 不保存到数据库（或标记为临时记录，定期清理）
- 只运行单个测试点（用户提供的输入）
- 不计入统计数据
- 响应速度优先（不需要排队）

---

## 前端使用流程

### 提交代码流程
1. 用户点击「提交」按钮
2. 展开折叠栏，切换到「提交」标签页
3. 调用 `POST /api/submit`
4. 获得 submission_id 后，每秒轮询 `GET /api/submission/:id`
5. 在折叠栏中实时显示评测状态和结果
6. 评测完成后停止轮询

### 测试样例流程
1. 用户在「测试样例」标签页输入测试数据
2. 点击「运行」按钮
3. 调用 `POST /api/run`
4. 在折叠栏中显示运行结果（输出或错误）

---

## 注意事项

1. **API兼容性**: 如果修改现有接口，请确保向后兼容
2. **错误处理**: 所有错误都应返回友好的错误信息
3. **性能考虑**: 测试功能可能被高频使用，需要做好限流和负载均衡
4. **日志记录**: 建议记录所有测试和提交请求，便于排查问题

---

## 待办事项

- [x] 确认 `/api/submission/:id` 接口返回格式是否包含所有必需字段
- [x] 实现 `/api/run` 接口
- [x] 添加测试功能的频率限制
- [x] 配置评测沙箱的资源限制
- [ ] 测试长时间运行的代码处理
- [ ] 测试大量输出的处理

---

## 实现说明

### 1. `/api/run` 接口已实现

**文件**: `goj-backend/pkg/controllers/run.go`

**实现特性**:
- ✅ 频率限制：每用户每分钟最多10次请求
- ✅ 代码大小限制：最大64KB
- ✅ 输入数据限制：最大1MB
- ✅ 安全沙箱执行
- ✅ 编译和运行两阶段处理
- ✅ 支持编译型和解释型语言
- ✅ 自动清理过期的频率计数器

**安全措施**:
- 使用沙箱隔离运行环境
- 资源限制（时间、内存、进程数）
- 频率限制防止滥用
- 不保存到数据库（临时运行）

### 2. `/api/submission/:id` 接口已增强

**文件**: `goj-backend/pkg/controllers/submission.go`

**返回字段**:
```json
{
  "code": 200,
  "data": {
    "id": 123456,
    "status": "Accepted",
    "testcases": [
      {
        "id": 1,
        "status": "Accepted",
        "time": 12,
        "memory": 1024,
        "error": null
      }
    ],
    "compileError": ""  // 编译错误信息
  }
}
```

**改进**:
- ✅ `testcases` 字段格式化为前端期望的数组格式
- ✅ 每个测试点包含 `id`, `status`, `time`, `memory`, `error`
- ✅ 独立的 `compileError` 字段
- ✅ 向后兼容旧版数据格式

---

## 使用示例

### 测试C++代码

```bash
curl -X POST http://localhost:8080/api/run \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "problemId": "10001",
    "language": "cpp",
    "code": "#include <iostream>\nusing namespace std;\nint main() {\n    int a, b;\n    cin >> a >> b;\n    cout << a + b << endl;\n    return 0;\n}\n",
    "input": "1 2\n"
  }'
```

**成功响应**:
```json
{
  "code": 200,
  "message": "运行完成",
  "data": {
    "output": "3\n",
    "time": 12,
    "memory": 1024,
    "error": ""
  }
}
```

### 测试Python代码

```bash
curl -X POST http://localhost:8080/api/run \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "language": "python",
    "code": "a, b = map(int, input().split())\nprint(a + b)\n",
    "input": "1 2\n"
  }'
```

### 频率限制错误

```json
{
  "code": 429,
  "message": "请求过于频繁，每分钟最多10次",
  "data": null
}
```

---

## 环境变量配置

### 沙箱地址

```bash
export SANDBOX_ADDR="http://localhost:5050"
```

如果未设置，默认使用 `http://localhost:5050`

---

## 待办事项
