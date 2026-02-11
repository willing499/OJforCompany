## ✅ 实现方案总结

### 1️⃣ **数据库层面**
新增两张表：
- **exam_monitor_events** - 记录所有监控事件（启动、结束、中断、违规）
- **exam_monitor_sessions** - 汇总每次监控会话的统计信息

### 2️⃣ **后端增强**
- **事件记录**：`/api/monitor/log-event` 支持所有类型事件（含元数据）
- **会话管理**：自动创建/更新会话记录，计算时长和违规次数
- **审核接口**：
  - `/api/monitor/review/:examId/:userId` - 获取单个用户详细数据
  - `/api/monitor/summary/:examId` - 获取整个考试汇总

### 3️⃣ **前端监控增强**
- **会话ID**：每次初始化生成唯一ID（`examId_userId_timestamp`）
- **中断捕获**：使用 `beforeunload` + `sendBeacon` 确保刷新时记录事件
- **事件分类**：
  - `monitor_start` - 监控启动
  - `monitor_stop` - 正常结束（交卷）
  - `monitor_interrupt` - 页面刷新/关闭
  - `screen_switch` / `window_blur` / `permission_revoked` - 违规行为

### 4️⃣ **管理员审核界面**
创建了 MonitorReview.vue：
- **汇总视图**：显示所有考生的监控统计（时长、违规、中断次数）
- **详情视图**：包含4个标签页
  - 会话记录（每次启动/结束的时间轴）
  - 事件日志（所有行为的详细记录）
  - 录制文件（屏幕/摄像头视频路径）
  - 统计数据（带异常警告）

### 5️⃣ **入口集成**
- 在考试管理页面添加"监控"按钮
- 路由：`/admin/monitor/review/:examId`

## 🎯 工作原理

**刷新/URL跳转时**：
1. `beforeunload` 监听器触发
2. 使用 `sendBeacon` 发送 `monitor_interrupt` 事件（保证请求成功）
3. 后端记录事件到文件和数据库
4. 更新会话表：`end_reason='page_unload'`, 增加中断计数

**人工审核时**：
1. 查看考生的所有会话（可能有多次刷新导致多个会话）
2. 检查中断次数是否异常（>2次触发警告）
3. 查看事件时间线（精确到毫秒）
4. 结合视频文件和时间戳进行判断

后端服务已重启，所有新增功能已生效！