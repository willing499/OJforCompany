# 前后端 API 重构计划：监控与成绩模块

## 1. 目标

*   **统一 API 响应结构**：引入泛型响应结构 `ApiResponse<T>`，规范状态码和消息返回，增强类型安全。
*   **DTO 层引入**：在后端引入 DTO (Data Transfer Object) 层，替代 `map[string]interface{}` 和匿名结构体，明确数据契约。
*   **前端 Service 层封装**：前端不再直接在组件中调用 API，而是通过 Service 层进行数据处理和类型转换。
*   **提升代码可维护性**：消除魔法字符串和类型断言，使代码更易读、易维护。

## 2. 涉及文件

### 后端 (Go)
*   `goj-backend/pkg/controllers/contestrank.go`: `GetContestScores`
*   `goj-backend/pkg/controllers/monitor.go`: `GetExamMonitorSummary`, `GetUserMonitorReview`
*   **新增**: `goj-backend/pkg/dtos/response.go` (通用响应)
*   **新增**: `goj-backend/pkg/dtos/contest_dto.go` (比赛相关 DTO)
*   **新增**: `goj-backend/pkg/dtos/monitor_dto.go` (监控相关 DTO)

### 前端 (Vue + TypeScript)
*   `goj-frontend/src/views/contest/ContestScoresView.vue`
*   `goj-frontend/src/views/admin/monitor/MonitorReview.vue`
*   **新增/修改**: `goj-frontend/src/types/api/response.d.ts` (通用响应接口)
*   **新增/修改**: `goj-frontend/src/types/dtos/contest.ts`
*   **新增/修改**: `goj-frontend/src/types/dtos/monitor.ts`
*   **新增**: `goj-frontend/src/services/ContestService.ts`
*   **新增**: `goj-frontend/src/services/MonitorService.ts`

## 3. 详细设计

### 3.1 后端 DTO 设计

#### 3.1.1 通用响应 (`pkg/dtos/response.go`)
```go
package dtos

type ApiResponse[T any] struct {
    Code    int    `json:"code"`
    Message string `json:"message"`
    Data    T      `json:"data,omitempty"`
}

func Success[T any](data T) ApiResponse[T] {
    return ApiResponse[T]{
        Code:    200,
        Message: "success",
        Data:    data,
    }
}

func Error(code int, message string) ApiResponse[any] {
    return ApiResponse[any]{
        Code:    code,
        Message: message,
    }
}
```

#### 3.1.2 比赛成绩 DTO (`pkg/dtos/contest_dto.go`)
```go
package dtos

import "time"

type ContestScoreItem struct {
    Rank       int        `json:"rank"`
    UserID     uint       `json:"userId"`
    Username   string     `json:"username"`
    Score      int        `json:"score"`
    TotalScore int        `json:"totalScore"`
    SubmitTime *time.Time `json:"submitTime"`
}

type ContestScoresResponse struct {
    ContestID     uint               `json:"contestId"`
    ContestName   string             `json:"contestName"`
    TotalScore    int                `json:"totalScore"`
    EnableMonitor bool               `json:"enableMonitor"`
    Scores        []ContestScoreItem `json:"scores"`
}
```

#### 3.1.3 监控 DTO (`pkg/dtos/monitor_dto.go`)
```go
package dtos

import "github.com/KrisLiu16/OnlineJudge-GOJ/goj-backend/pkg/models"

type MonitorUserSummary struct {
    UserID          uint   `json:"userId"`
    Username        string `json:"username"`
    SessionCount    int    `json:"sessionCount"`
    TotalDuration   int64  `json:"totalDuration"`
    ViolationCount  int    `json:"violationCount"`
    InterruptCount  int    `json:"interruptCount"`
    HasScreenRecord bool   `json:"hasScreenRecord"`
    HasCameraRecord bool   `json:"hasCameraRecord"`
}

type MonitorReviewResponse struct {
    Sessions        []models.ExamMonitorSession `json:"sessions"`
    Events          []models.ExamMonitorEvent   `json:"events"`
    Records         []models.ExamMonitorRecord  `json:"records"`
    TotalDuration   int64                       `json:"totalDuration"`
    TotalViolations int                         `json:"totalViolations"`
    InterruptCount  int                         `json:"interruptCount"`
    SessionCount    int                         `json:"sessionCount"`
}
```

### 3.2 前端类型与 Service 设计

#### 3.2.1 类型定义
将在 `src/types/dtos` 下创建对应的 TypeScript 接口，与后端 DTO 保持一致。

#### 3.2.2 Service 层封装
*   `ContestService.getContestScores(contestId: string): Promise<ContestScoresResponse>`
    *   调用 API。
    *   处理数据（例如：处理 `submitTime` 的空值，格式化日期等，虽然最好在组件层做展示处理，但 Service 层可以确保数据结构的完整性）。
*   `MonitorService.getExamSummary(examId: string): Promise<MonitorUserSummary[]>`
*   `MonitorService.getUserReview(examId: string, userId: string): Promise<MonitorReviewResponse>`

## 4. 实施步骤

1.  **后端实现** (Code Mode):
    *   创建 `pkg/dtos` 目录及相关文件。
    *   重构 `contestrank.go` 使用 `ContestScoresResponse`。
    *   重构 `monitor.go` 使用 `MonitorUserSummary` 和 `MonitorReviewResponse`。
    *   确保所有修改后的接口返回 `ApiResponse` 结构。

2.  **前端实现** (Code Mode):
    *   创建 `src/types/dtos` 目录及类型定义。
    *   更新 `src/utils/http.ts` 或相关 API 封装以支持泛型响应。
    *   创建 `src/services` 目录及 Service 文件。
    *   修改 `ContestScoresView.vue` 和 `MonitorReview.vue` 使用 Service 层。

3.  **验证** (Debug Mode / Browser Action):
    *   启动前后端。
    *   访问比赛成绩页面，验证数据加载正常。
    *   访问监控审核页面，验证数据加载正常。
    *   检查网络请求响应，确认结构符合预期。

## 5. 后续计划
*   将此模式推广到其他模块（题目管理、用户管理等）。
*   引入 Swagger/OpenAPI 自动生成文档。
