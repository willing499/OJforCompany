# 成绩系统实现总结

## 完成的功能

### 1. 题目分数显示
**位置**: [ContestProblemView.vue](goj-frontend/src/views/contest/ContestProblemView.vue#L87)

**实现**: 
- 在题目标题旁边显示分数，格式为 "题目名称(xx分)"
- 添加了 `.problem-score` 样式类，使用主题色 `var(--c600)` 高亮显示分数

**效果**: 用户在答题时可以清楚看到每道题目的分值

---

### 2. ACM 模式编程题评分
**位置**: [contest.go](goj-backend/pkg/controllers/contest.go) - `FinishContest` 函数

**实现逻辑**:
1. **选择题/填空题**: 直接判分，获取 `UserExamAnswer` 中的 `score` 字段
2. **编程题**: ACM 模式 - 二元评分
   - 检查用户是否有状态为 "Accepted" 的提交
   - 如果 AC: 获得该题全部分数（从 `Contest.ProblemScores` 映射中获取，默认 10 分）
   - 如果未 AC: 获得 0 分
3. **总分计算**: `总分 = 选择题得分 + 填空题得分 + 编程题AC分数`
4. **存储**: 更新 `ContestUser.Score` 字段

**关键代码片段**:
```go
// Step 7.2: 计算编程题得分（ACM模式：AC=全分，否则=0）
var programmingScore int
for _, problemIDStr := range problemIDs {
    var acceptedExists bool
    config.DB.Table("submissions").
        Where("user_id = ? AND problem_id = ? AND status = ?", userID, problemIDStr, "Accepted").
        Select("COUNT(*) > 0").
        Scan(&acceptedExists)
    
    if acceptedExists {
        score := contest.ProblemScores[problemIDStr]
        if score == 0 {
            score = 10 // 默认分数
        }
        programmingScore += score
    }
}
totalScore := examScore + programmingScore
```

---

### 3. 用户得分显示
**位置**: 
- 后端: [contestrank.go](goj-backend/pkg/controllers/contestrank.go) - `GetContest` 函数
- 前端: [ContestDetailView.vue](goj-frontend/src/views/contest/ContestDetailView.vue#L44)

**实现**:
- **后端**: 
  - 在 `GetContest` API 中返回 `userScore` (用户得分) 和 `totalScore` (比赛总分)
  - 仅在用户状态为 "submitted" 时返回分数
  
- **前端**:
  - 在比赛详情页显示: "得分: XX / YY"
  - 在交卷后的状态区域显示: "你的得分: XX / YY"
  - 使用蓝色高亮显示得分

**API 返回示例**:
```json
{
  "code": 200,
  "data": {
    "contest": { ... },
    "userScore": 85,
    "totalScore": 100
  }
}
```

---

### 4. 成绩统计页面（管理员）
**位置**: 
- 路由: [index.ts](goj-frontend/src/router/index.ts#L207)
- 页面: [ContestScoresView.vue](goj-frontend/src/views/contest/ContestScoresView.vue)
- API: [contestrank.go](goj-backend/pkg/controllers/contestrank.go) - `GetContestScores`
- 入口: [ContestDetailView.vue](goj-frontend/src/views/contest/ContestDetailView.vue#L12) - "成绩统计" 按钮

**功能**:
- **权限**: 仅管理员可见和访问
- **入口**: 比赛详情页头部的 "成绩统计" 按钮
- **展示内容**:
  - 比赛名称和总分
  - 参与人数
  - 成绩表格，包含：
    - 排名（前三名使用金银铜牌样式）
    - 用户名
    - 得分（高亮显示）
    - 总分
    - 提交时间
- **功能特性**:
  - 按分数降序排列
  - 用户名搜索过滤
  - 响应式设计，支持移动端

**API 端点**: `GET /api/contests/:id/scores`

**返回数据结构**:
```json
{
  "code": 200,
  "data": {
    "contestId": "10001",
    "contestName": "期末考试",
    "totalScore": 100,
    "scores": [
      {
        "rank": 1,
        "userId": 123,
        "username": "student1",
        "score": 95,
        "totalScore": 100,
        "submitTime": "2024-01-01T12:00:00Z"
      }
    ]
  }
}
```

---

### 5. 数据库更新
**位置**: 
- 模型: [contest.go](goj-backend/pkg/models/contest.go) - 添加 `TotalScore` 字段
- 迁移: [migrations.go](goj-backend/pkg/config/migrations.go)

**改动**:
1. **Contest 模型**: 添加 `TotalScore int` 字段
2. **数据库迁移**: 
   - 自动添加 `total_score` 列到 `contests` 表
   - 设置默认值为 0
   - 对现有记录更新为 0

**字段定义**:
```go
TotalScore int `json:"totalScore" gorm:"default:0"` // 比赛总分
```

---

## API 变更汇总

### 新增 API
| 端点 | 方法 | 权限 | 说明 |
|------|------|------|------|
| `/api/contests/:id/scores` | GET | Admin Only | 获取比赛成绩统计 |

### 修改的 API
| 端点 | 变更 | 说明 |
|------|------|------|
| `/api/contests/:id` | 新增返回字段 | 添加 `userScore` 和 `totalScore` 字段 |
| `/api/contests/:id/finish` | 修改计分逻辑 | 实现 ACM 模式，更新 `ContestUser.score` |

---

## 文件清单

### 后端修改
1. [goj-backend/pkg/models/contest.go](goj-backend/pkg/models/contest.go) - 添加 TotalScore 字段
2. [goj-backend/pkg/controllers/contest.go](goj-backend/pkg/controllers/contest.go) - 修改 FinishContest 计分逻辑
3. [goj-backend/pkg/controllers/contestrank.go](goj-backend/pkg/controllers/contestrank.go) - 修改 GetContest 返回，新增 GetContestScores
4. [goj-backend/pkg/routes/routes.go](goj-backend/pkg/routes/routes.go) - 添加成绩统计路由
5. [goj-backend/pkg/config/migrations.go](goj-backend/pkg/config/migrations.go) - 添加 total_score 列迁移

### 前端修改/新增
1. [goj-frontend/src/views/contest/ContestProblemView.vue](goj-frontend/src/views/contest/ContestProblemView.vue) - 显示题目分数
2. [goj-frontend/src/views/contest/ContestDetailView.vue](goj-frontend/src/views/contest/ContestDetailView.vue) - 显示用户得分，添加成绩统计入口
3. [goj-frontend/src/views/contest/ContestScoresView.vue](goj-frontend/src/views/contest/ContestScoresView.vue) - **新增** 成绩统计页面
4. [goj-frontend/src/api/contests.ts](goj-frontend/src/api/contests.ts) - 添加 getContestScores API
5. [goj-frontend/src/router/index.ts](goj-frontend/src/router/index.ts) - 添加成绩统计路由

---

## 核心特性说明

### ACM 模式 vs IOI 模式
本系统采用 **ACM 模式** 对编程题评分:
- **ACM**: 二元评分 - AC(通过) = 全部分数，其他 = 0 分
- ~~IOI~~: 部分分 - 根据通过的测试用例数量给分（本系统不使用）

### 计分时机
- **选择题/填空题**: 交卷时后端判分
- **编程题**: 实时提交判题，交卷时统计 AC 状态
- **总分计算**: 交卷时一次性计算并保存到 `ContestUser.score`

### 权限控制
- **用户**: 可查看自己的得分
- **管理员**: 可查看所有参赛用户的成绩统计

---

## 测试建议

1. **题目分数显示**: 
   - 进入任意比赛题目，检查题目标题是否显示分数

2. **评分逻辑**:
   - 创建包含选择题、填空题、编程题的比赛
   - 设置各题目分数（在 `ProblemScores` 中）
   - 提交答案并交卷
   - 检查得分计算是否正确

3. **成绩统计**:
   - 以管理员身份登录
   - 进入比赛详情页
   - 点击"成绩统计"按钮
   - 检查成绩列表是否按分数降序排列
   - 测试搜索功能

---

## 注意事项

1. **数据库迁移**: 首次启动后端时会自动添加 `total_score` 列
2. **现有数据**: 现有比赛的 `total_score` 会被设置为 0，需要管理员手动更新
3. **分数配置**: 每道题的分数存储在 `Contest.ProblemScores` 中，需要在创建/编辑比赛时设置
4. **TypeScript 错误**: 前端有一些 TypeScript 类型检查错误（Vue 导入），但不影响运行

---

## 下一步优化建议

1. **自动计算总分**: 在创建/编辑比赛时，根据 `ProblemScores` 自动计算并设置 `TotalScore`
2. **成绩导出**: 添加导出成绩为 Excel 功能
3. **成绩查询**: 为普通用户提供查看自己历史成绩的功能
4. **统计图表**: 在成绩统计页面添加分数分布图表
