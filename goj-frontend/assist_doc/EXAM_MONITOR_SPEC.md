# 考试监控功能接口规范

## 概述
本文档定义了后续可能添加的考试监控功能的接口规范，包括前端钩子和后端 API 设计。

## 前端监控组件设计

### 1. 监控组件位置
```
goj-frontend/src/components/exam/
├── ExamMonitor.vue          # 主监控组件
├── ScreenRecorder.vue       # 屏幕录制组件
├── WebcamMonitor.vue        # 摄像头监控组件
└── FocusTracker.vue         # 切屏检测组件
```

### 2. 组件接口定义

#### ExamMonitor.vue (主组件)
```typescript
interface ExamMonitorProps {
  contestId: string          // 考试ID
  enableScreenRecord?: boolean   // 是否启用屏幕录制
  enableWebcam?: boolean         // 是否启用摄像头
  enableFocusTracking?: boolean  // 是否启用切屏检测
  warningThreshold?: number      // 警告阈值（切屏次数）
}

interface ExamMonitorEvents {
  'violation-detected': (type: ViolationType, data: any) => void
  'recording-started': () => void
  'recording-stopped': () => void
}

enum ViolationType {
  SCREEN_SWITCH = 'screen_switch',   // 切屏
  TAB_SWITCH = 'tab_switch',         // 切换标签页
  WINDOW_BLUR = 'window_blur',       // 窗口失焦
  FULLSCREEN_EXIT = 'fullscreen_exit', // 退出全屏
  COPY_PASTE = 'copy_paste',         // 复制粘贴
  RIGHT_CLICK = 'right_click',       // 右键点击
}
```

#### ScreenRecorder.vue (屏幕录制)
```typescript
interface ScreenRecorderProps {
  contestId: string
  userId: number
  autoStart?: boolean
  uploadInterval?: number  // 上传间隔（秒）
}

// API 接口
POST /api/exam/recording/start
{
  "contestId": "string",
  "userId": number,
  "timestamp": "ISO8601"
}

POST /api/exam/recording/upload
Content-Type: multipart/form-data
{
  "contestId": "string",
  "userId": number,
  "chunk": File,      // 视频片段
  "sequence": number  // 序列号
}

POST /api/exam/recording/stop
{
  "contestId": "string",
  "userId": number,
  "timestamp": "ISO8601"
}
```

#### WebcamMonitor.vue (摄像头监控)
```typescript
interface WebcamMonitorProps {
  contestId: string
  userId: number
  snapshotInterval?: number  // 快照间隔（秒）
  enableFaceDetection?: boolean
}

// API 接口
POST /api/exam/webcam/snapshot
Content-Type: multipart/form-data
{
  "contestId": "string",
  "userId": number,
  "image": File,
  "timestamp": "ISO8601",
  "faceDetected": boolean  // 是否检测到人脸
}
```

#### FocusTracker.vue (切屏检测)
```typescript
interface FocusTrackerProps {
  contestId: string
  userId: number
  maxViolations?: number  // 最大违规次数
  autoSubmit?: boolean    // 超过阈值自动交卷
}

interface FocusEvent {
  type: ViolationType
  timestamp: string
  duration?: number  // 失焦持续时间（秒）
}

// API 接口
POST /api/exam/violations/log
{
  "contestId": "string",
  "userId": number,
  "type": "screen_switch" | "tab_switch" | "window_blur" | ...,
  "timestamp": "ISO8601",
  "duration": number
}

GET /api/exam/violations/:contestId/:userId
Response: {
  "code": 200,
  "data": {
    "violations": FocusEvent[],
    "totalCount": number,
    "warningIssued": boolean
  }
}
```

## 后端 API 设计

### 数据库表设计

#### exam_recordings (录屏记录)
```sql
CREATE TABLE exam_recordings (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  contest_id VARCHAR(50) NOT NULL,
  user_id INT NOT NULL,
  start_time DATETIME NOT NULL,
  end_time DATETIME,
  video_path VARCHAR(255),
  status VARCHAR(20),  -- 'recording', 'completed', 'failed'
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_contest_user (contest_id, user_id)
);
```

#### exam_webcam_snapshots (摄像头快照)
```sql
CREATE TABLE exam_webcam_snapshots (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  contest_id VARCHAR(50) NOT NULL,
  user_id INT NOT NULL,
  image_path VARCHAR(255) NOT NULL,
  face_detected BOOLEAN DEFAULT FALSE,
  timestamp DATETIME NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_contest_user (contest_id, user_id)
);
```

#### exam_violations (违规记录)
```sql
CREATE TABLE exam_violations (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  contest_id VARCHAR(50) NOT NULL,
  user_id INT NOT NULL,
  violation_type VARCHAR(50) NOT NULL,
  duration INT,  -- 持续时间（秒）
  timestamp DATETIME NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_contest_user (contest_id, user_id),
  INDEX idx_type (violation_type)
);
```

### 后端 Controller 预留
```go
// pkg/controllers/exam_monitor.go

// 开始录屏
func StartRecording(c *gin.Context) {
  // TODO: 实现录屏开始逻辑
}

// 上传录屏片段
func UploadRecordingChunk(c *gin.Context) {
  // TODO: 实现录屏片段上传逻辑
}

// 停止录屏
func StopRecording(c *gin.Context) {
  // TODO: 实现录屏停止逻辑
}

// 上传摄像头快照
func UploadWebcamSnapshot(c *gin.Context) {
  // TODO: 实现快照上传逻辑
}

// 记录违规行为
func LogViolation(c *gin.Context) {
  // TODO: 实现违规记录逻辑
}

// 获取违规记录
func GetViolations(c *gin.Context) {
  // TODO: 实现获取违规记录逻辑
}
```

### 路由预留
```go
// pkg/routes/exam_monitor.go

func SetupExamMonitorRoutes(router *gin.Engine) {
  monitor := router.Group("/api/exam")
  monitor.Use(middleware.AuthMiddleware())
  {
    // 录屏相关
    monitor.POST("/recording/start", controllers.StartRecording)
    monitor.POST("/recording/upload", controllers.UploadRecordingChunk)
    monitor.POST("/recording/stop", controllers.StopRecording)
    
    // 摄像头相关
    monitor.POST("/webcam/snapshot", controllers.UploadWebcamSnapshot)
    
    // 违规记录相关
    monitor.POST("/violations/log", controllers.LogViolation)
    monitor.GET("/violations/:contestId/:userId", controllers.GetViolations)
  }
}
```

## 前端使用示例

### 在考试页面中集成监控
```vue
<!-- views/contest/ContestDetailView.vue -->
<template>
  <div class="contest-container">
    <!-- 考试监控组件 -->
    <ExamMonitor
      v-if="isMonitoringEnabled"
      :contest-id="contestId"
      :enable-screen-record="contest.enableScreenRecord"
      :enable-webcam="contest.enableWebcam"
      :enable-focus-tracking="contest.enableFocusTracking"
      :warning-threshold="contest.violationThreshold"
      @violation-detected="handleViolation"
    />
    
    <!-- 原有考试内容 -->
    <div class="contest-content">
      <!-- ... -->
    </div>
  </div>
</template>

<script setup lang="ts">
import ExamMonitor from '@/components/exam/ExamMonitor.vue'

const handleViolation = (type: ViolationType, data: any) => {
  // 处理违规行为
  console.warn('检测到违规行为:', type, data)
  // 可以显示警告、记录日志或自动交卷
}
</script>
```

## 配置项

### 考试监控配置（后台管理）
在创建/编辑考试时添加监控选项：
```typescript
interface ContestMonitorSettings {
  enableScreenRecord: boolean      // 启用屏幕录制
  enableWebcam: boolean            // 启用摄像头
  enableFocusTracking: boolean     // 启用切屏检测
  violationThreshold: number       // 违规阈值
  autoSubmitOnViolation: boolean   // 超过阈值自动交卷
  webcamSnapshotInterval: number   // 摄像头快照间隔（秒）
  recordingUploadInterval: number  // 录屏上传间隔（秒）
}
```

## 注意事项
1. **隐私合规**：需要明确告知考生监控内容，并获得同意
2. **存储空间**：录屏和快照会占用大量存储空间，需要制定清理策略
3. **网络带宽**：实时上传需要稳定的网络连接
4. **浏览器兼容性**：屏幕录制和摄像头访问需要浏览器支持
5. **性能影响**：监控功能可能影响系统性能，需要优化
