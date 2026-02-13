很敏锐的问题！这确实是做题平台最核心的流程之一。

目前的 **GOJ (Your Project)** 采用的是比较传统的 **“文件系统关联”** 模式，而不是 **“数据库关联”**。

### 1. 现状：它是如何工作的？

目前系统中，题目和测试用例的关联纯粹是靠 **目录结构和文件命名** 来维系的，并没有一张 `test_cases` 表在数据库里存着。

#### (1) 存储结构
当你创建一道 ID 为 `1001` 的题目时，后台会在物理磁盘（服务器硬盘）上创建这样的目录结构：

```text
data/
└── problems/
    └── 1001/              <-- 题目ID
        ├── problem.json   <-- 题目描述、标题、标签等
        └── data/          <-- 测试数据目录
            ├── 1.in       <-- 第1个点的输入
            ├── 1.out      <-- 第1个点的预期输出
            ├── 2.in
            └── 2.out
```

*   **代码证据**：你在 strategy.go 中可以看到 `getTestCases` 函数，它通过 `filepath.Join("data", "problems", problemID, "data")` 直接去读这个目录。

#### (2) 判题流程
当一名候选人点击“提交”时，发生了以下步骤：

1.  **组装任务**：后端收到代码，封装成一个 `JudgeTask` 结构体（包含代码 + 题目ID）。
2.  **查找用例**：判题机不查数据库，而是拿着 `题目ID` 去上述目录扫描所有的 `.in` 和 `.out` 文件。
3.  **运行比对**：
    *   编译用户的代码生成可执行文件 `user_prog`。
    *   循环读取每个 `.in` 文的内容，喂给 `user_prog` 的标准输入 (stdin)。
    *   捕获 `user_prog` 的标准输出 (stdout)。
    *   将捕获的输出与对应的 `.out` 文件内容进行比对（去除末尾空格/换行后）。
4.  **返回结果**：只要有一个测试点不一样，就判 `WA (Wrong Answer)`；超时就 `TLE`；全对才 `AC`。

### 2. 改造建议：公司级项目应该怎么做？

虽然“文件存储”性能好（不占数据库IO），但对于公司内部的笔试平台，**“纯文件管理”有很多弊端**：
*   ❌ **无法精确计分**：文件很难标记“第1个点10分，第2个点50分”。
*   ❌ **无法部分展示**：很难实现“样例可见，测试点隐藏”的控制。
*   ❌ **维护困难**：没有数据库记录，想统计“哪个测试点最容易错”很难。

因此，你的任务书要求建立 `test_cases` 数据库表是非常合理的。

#### 推荐的设计方案（混合模式）

即使有了数据库表，我们也**不建议**把巨大的测试数据（这就可能有几十MB）直接存进 MySQL 的 `TEXT` 字段，那样数据库会爆炸。
**最佳实践是：数据库存“元数据（Metadata）”，文件系统存“实际内容”。**

**数据库模型补充 (pkg/models/problem.go):**

```go
type TestCase struct {
    ID        uint   `gorm:"primarykey"`
    ProblemID string `gorm:"index;size:10;not null"`
    
    // 基础信息
    InputFile  string `gorm:"size:255"` // 例如 "1.in"，指向 data/problems/1001/data/1.in
    OutputFile string `gorm:"size:255"` // 例如 "1.out"
    
    // 只有数据库才能灵活控制的字段
    Score      int    `gorm:"default:10"`     // 该点的分数
    IsSample   bool   `gorm:"default:false"`  // 是否是题目描述里展示的“样例”
    IsHidden   bool   `gorm:"default:true"`   // 对于候选人是否隐藏（有些笔试会给看几个公开用例）
    
    // 扩展：如果你确实想存小数据在库里，可以加这个，大文件还是存路径
    InputText  string `gorm:"type:text"`      
    OutputText string `gorm:"type:text"`
}
```

### 3. 下一步行动

既然你已经理解了流程，我们可以开始着手创建数据库文件了。你需要我帮你先生成 models 下的那几个新的 `.go` 文件吗（Candidate, Job, Exam...）？


---

很敏锐的问题！这确实是做题平台最核心的流程之一。

目前的 **GOJ (Your Project)** 采用的是比较传统的 **“文件系统关联”** 模式，而不是 **“数据库关联”**。

### 1. 现状：它是如何工作的？

目前系统中，题目和测试用例的关联纯粹是靠 **目录结构和文件命名** 来维系的，并没有一张 `test_cases` 表在数据库里存着。

#### (1) 存储结构
当你创建一道 ID 为 `1001` 的题目时，后台会在物理磁盘（服务器硬盘）上创建这样的目录结构：

```text
data/
└── problems/
    └── 1001/              <-- 题目ID
        ├── problem.json   <-- 题目描述、标题、标签等
        └── data/          <-- 测试数据目录
            ├── 1.in       <-- 第1个点的输入
            ├── 1.out      <-- 第1个点的预期输出
            ├── 2.in
            └── 2.out
```

*   **代码证据**：你在 strategy.go 中可以看到 `getTestCases` 函数，它通过 `filepath.Join("data", "problems", problemID, "data")` 直接去读这个目录。

#### (2) 判题流程
当一名候选人点击“提交”时，发生了以下步骤：

1.  **组装任务**：后端收到代码，封装成一个 `JudgeTask` 结构体（包含代码 + 题目ID）。
2.  **查找用例**：判题机不查数据库，而是拿着 `题目ID` 去上述目录扫描所有的 `.in` 和 `.out` 文件。
3.  **运行比对**：
    *   编译用户的代码生成可执行文件 `user_prog`。
    *   循环读取每个 `.in` 文的内容，喂给 `user_prog` 的标准输入 (stdin)。
    *   捕获 `user_prog` 的标准输出 (stdout)。
    *   将捕获的输出与对应的 `.out` 文件内容进行比对（去除末尾空格/换行后）。
4.  **返回结果**：只要有一个测试点不一样，就判 `WA (Wrong Answer)`；超时就 `TLE`；全对才 `AC`。

### 2. 改造建议：公司级项目应该怎么做？

虽然“文件存储”性能好（不占数据库IO），但对于公司内部的笔试平台，**“纯文件管理”有很多弊端**：
*   ❌ **无法精确计分**：文件很难标记“第1个点10分，第2个点50分”。
*   ❌ **无法部分展示**：很难实现“样例可见，测试点隐藏”的控制。
*   ❌ **维护困难**：没有数据库记录，想统计“哪个测试点最容易错”很难。

因此，你的任务书要求建立 `test_cases` 数据库表是非常合理的。

#### 推荐的设计方案（混合模式）

即使有了数据库表，我们也**不建议**把巨大的测试数据（这就可能有几十MB）直接存进 MySQL 的 `TEXT` 字段，那样数据库会爆炸。
**最佳实践是：数据库存“元数据（Metadata）”，文件系统存“实际内容”。**

**数据库模型补充 (pkg/models/problem.go):**

```go
type TestCase struct {
    ID        uint   `gorm:"primarykey"`
    ProblemID string `gorm:"index;size:10;not null"`
    
    // 基础信息
    InputFile  string `gorm:"size:255"` // 例如 "1.in"，指向 data/problems/1001/data/1.in
    OutputFile string `gorm:"size:255"` // 例如 "1.out"
    
    // 只有数据库才能灵活控制的字段
    Score      int    `gorm:"default:10"`     // 该点的分数
    IsSample   bool   `gorm:"default:false"`  // 是否是题目描述里展示的“样例”
    IsHidden   bool   `gorm:"default:true"`   // 对于候选人是否隐藏（有些笔试会给看几个公开用例）
    
    // 扩展：如果你确实想存小数据在库里，可以加这个，大文件还是存路径
    InputText  string `gorm:"type:text"`      
    OutputText string `gorm:"type:text"`
}
```

### 3. 下一步行动

既然你已经理解了流程，我们可以开始着手创建数据库文件了。你需要我帮你先生成 models 下的那几个新的 `.go` 文件吗（Candidate, Job, Exam...）？

---

确实，**招聘场景**和**OJ社区场景**最大的区别就在这里：
*   **OJ/比赛**：默认是开放的，只要注册我就能参加，或者输个公开密码就能进。
*   **招聘**：必须是**强管控**的，采用 **“白名单邀请制”**。

你的担心非常切中痛点。如果没有严格的权限控制，招聘流程就会乱套。为了解决这个问题，我们需要在数据库设计上做两层保障：**白名单关联表** 和 **状态机管控**。

### 核心解法：ExamCandidate 表即“准考证”

我们之前提到的 `ExamCandidate` 表，它的本质不仅是记录“谁参加了考试”，更是一张 **“准考证表”**。

如果候选人 A 想要参加考试 B：
1.  后端会去查 `ExamCandidate` 表。
2.  **查不到记录？** -> 直接拒绝访问（“您未被邀请”）。
3.  **查到了但状态不对？** -> 拒绝访问（“您已交卷”或“考试尚未开始”）。

让我们把这张表的设计做得更细致一点，以满足你的“防呆/防作弊”需求：

```go
type ExamCandidate struct {
    ID            uint   `gorm:"primarykey"`
    
    // 核心关联：只有存在这条记录，才代表被邀请了
    ExamSessionID uint   `gorm:"index;not null;uniqueIndex:idx_exam_cand"`
    CandidateID   uint   `gorm:"index;not null;uniqueIndex:idx_exam_cand"`
    
    // 权限与流程控制字段
    // 1. 唯一准考证号/Token：用于生成专属链接，防止简单的URL猜测
    AccessKey     string `gorm:"size:64;unique;not null"` 
    
    // 2. 状态机：严格控制流程
    // invited: 已发送邀请，未点击
    // ready: 已确认须知，等待开始
    // running: 正在答题中
    // submitted: 已交卷 (不可再进)
    // graded: 已判分
    Status        string `gorm:"size:20;default:'invited'"` 
    
    // 3. 时间锁：防止一人多次刷题或超时重考
    FirstLoginTime *time.Time // 第一次进入考试的时间
    SubmitTime     *time.Time // 交卷时间
    
    // 4. 设备/IP指纹 (可选，防代考)
    LoginIP       string `gorm:"size:50"`
}
```

### 针对你提出的两个具体痛点

#### 痛点 1：候选人重复参加（比如想刷分）
*   **数据库层解决**：利用 `gorm:"uniqueIndex:idx_exam_cand"` 联合唯一索引。
    *   数据库物理层面保证了 `(SessionID=101, CandidateID=张三)` 这对组合只能有一条记录。
    *   HR 无法给同一个人在同一场考试里发两张准考证。
*   **逻辑层解决**：如果候选人点击开始，检查 `Status`。
    *   如果是 `submitted`，直接拦截：“您已完成本场考试，无法再次进入”。

#### 痛点 2：没过初试就直接进复雪（跳关）
*   **业务流程解决（人工结合系统）**：
    *   因为是“邀请制”，候选人**无法自己点击“报名”**。
    *   **初试场次**：HR 导入名单 -> 系统生成 `ExamCandidate` 记录 -> 该批人能进初试。
    *   **复试场次**：HR 只能从初试成绩单里筛选通过的人 -> 再次导入到复试场次 ->生成新的 `ExamCandidate` 记录。
    *   **根本没有“自动晋级”的漏洞**：只要 HR 不手动（或通过自动化脚本）把他在复试场次里创建记录，他连复试的入口都看不到。

### 总结设计原则

对于公司内部项目，我的建议是：**相信数据库的约束，而不是前端的隐藏。**

现在方案清晰了，我们先把这些为了招聘业务定制的数据库模型文件建立起来，如何？我建议我们创建以下文件：
1.  `pkg/models/candidate.go` (候选人)
2.  `pkg/models/job.go` (岗位)
3.  `pkg/models/exam.go` (考试场次 + 关系表)

你需要我为你生成这些代码吗？

---

- 那也就是说虽然不太好找得到他们，但他们确实已经持久化了。且在容器启动时，我可以通过Mysql或者redis直接增删改查这些同步持久化的数据库对吧，（只要不修改yaml配置）。


没错，你的理解完全正确！

虽然这些文件在文件系统里藏得比较深，但它们已经实现了**真正的持久化**。你可以放心大胆地对数据库进行增删改查，所有的更改都会即时写入到你定义的那些 `volumes` 中。

以下是几个关于这种“持久化”行为的关键点，能帮你更透彻地理解：

### 1. 数据的“生命周期”独立于容器

这是 Docker 最核心的设计之一。

* **容器挂了/删了：** 当你执行 `docker-compose down` 时，容器会被销毁，但你的 `mysql_data` 和 `redis_data` **依然存在**。
* **容器重启/重新创建：** 当你再次执行 `docker-compose up -d` 时，Docker 会找到这些同名的卷，并重新“挂接”到新创建的容器里。
* **数据同步：** 只要容器在运行，你在数据库里插入的一条记录，会立即同步写入到宿主机的磁盘文件里。

### 2. 只要不改 YAML，数据就是安全的

正如你所说，只要你不修改 YAML 中关于 `volumes` 的**左半部分**（即卷名或宿主机路径），数据就会一直对齐。

* **修改镜像没关系：** 哪怕你把 `mysql:8.0` 改成 `mysql:8.4`，只要挂载的还是 `mysql_data`，新版本的数据库容器启动后依然能读取旧的数据。
* **唯一需要小心的情况：** 如果你执行了 `docker-compose down -v`（带了 `-v` 参数），Docker 会连同容器和**具名卷**一并删除。这通常用于重置开发环境，操作时要谨慎。

### 3. 操作建议：如何“看见”这些数据

既然在文件系统里找它们很麻烦，通常我们不建议去 WSL 路径下翻找，而是通过以下两种更“专业”的方式：

* **使用管理工具：** 因为你在 YAML 里配置了端口映射 `"3306:3306"`，你可以直接在 Windows 上安装 **Navicat** 或 **DBeaver**，连接 `localhost:3306`。你在工具里看到的每一行数据，其实就是那堆“找不到的文件”里的具体内容。
* **命令行操作：** 如果你想直接进入容器看一眼：
```bash
docker exec -it goj-mysql mysql -u goj -pgoj123456

```


这条命令相当于你钻进了集装箱内部去操作货物。

### 4. 补充一个细节：`privileged: true`

在你的 YAML 里，`goj-judge` 开启了 `privileged` 权限。这意味着判题容器拥有几乎等同于宿主机的权限。在持久化数据时，这种容器产生的日志或缓存文件有时会拥有特殊权限，如果你以后发现某些挂载出来的文件夹“删不掉”或者“打不开”，通常是因为这个权限设置。

---

**你想了解如何为这些持久化的数据做定期备份（例如导出 `.sql` 文件到你的 Ubuntu 目录）吗？**

---

在 candidate_controller.go 中，这一行代码是 **GORM**（Go 的 ORM 框架）最典型的查询用法。

```go
if err := config.DB.Where("email = ?", req.Email).First(&existingUser).Error; err == nil { ... }
```

以下是针对这段代码及本项目的 GORM 核心知识点讲解：

### 1. 链式操作 (Chainable Methods)
GORM 的核心通过链式调用来构建 SQL 语句：
*   **`config.DB`**: 项目全局的数据库连接句柄（在 `pkg/config/database.go` 中初始化）。
*   **`.Where("email = ?", req.Email)`**: 构建 `WHERE` 子句。使用 `?` 作为**占位符**是非常关键的，它可以**防止 SQL 注入**。
*   **`.First(&existingUser)`**: 执行查询并获取**第一条**结果。它会将结果映射（Scan）到 `existingUser` 这个结构体实例中。

### 2. 错误处理逻辑 (Error Handling)
在 GORM 中，`.Error` 用于获取执行过程中的错误。
*   **特殊点**：当 `First` 查询找不到记录时，GORM 会返回一个特定的错误 `gorm.ErrRecordNotFound`。
*   **本行代码逻辑**：这里用 `err == nil` 判断。如果 `err` 是 `nil`，说明**找到了**记录，即该邮箱已被占用，所以返回 409 冲突。

### 3. 本项目必须掌握的 GORM 核心用法

除了查询，该文件中还展示了其他核心操作：

#### A. 创建记录 (Create)
candidate_controller.go
```go
config.DB.Create(&newUser) // 生成 INSERT INTO 语句
```
*   **注意**：传入的是结构体指针。执行成功后，数据库生成的自增 ID 会自动写回 `newUser.ID`。

#### B. 更新记录 (Updates)
candidate_controller.go
```go
config.DB.Model(&user).Updates(updates) // updates 是一个 map[string]interface{}
```
*   **技巧**：如果你使用 **Map** 进行更新，GORM 会更新所有字段（包括零值字段）。如果你传入的是**结构体**，GORM 默认**只更新非零值**字段（即不会把字符串更新为空，把数字更新为 0）。

#### C. 分页与计数 (Limit/Offset/Count)
candidate_controller.go
```go
query.Count(&total) // 获取总数
query.Order("id desc").Offset(offset).Limit(pageSize).Find(&users) 
```
*   这是标准的列表接口写法。`Find` 用于查询多条记录并填入切片（Slice）中。

#### D. 删除记录 (Delete)
candidate_controller.go
```go
config.DB.Delete(&models.User{}, id)
```

### 总结：GORM 开发的三原则
1.  **永远不要手动拼接 SQL 字符串**：始终使用 `?` 占位符避免安全风险。
2.  **始终检查 `.Error`**：无论是增删改查，最后都要通过 `.Error` 确认是否成功。
3.  **理解结构体映射**：GORM 依赖结构体字段名和 `gorm` 标签。例如在 `models/user.go` 中，字段名 `Username` 会默认映射到数据库表的 `username` 列。

---

在 contest.go 中，Gin 框架的使用涵盖了 Web 开发中最核心的几个知识点。以下是针对这段代码的详细讲解：

### 1. Gin 的核心：`*gin.Context`
代码中每个路由处理函数（如 `CreateContest`）都接收一个 `c *gin.Context` 参数。它是 Gin 的心脏，封装了 HTTP 请求的所有信息（Header、Body、参数等）和响应的方法。

### 2. 请求数据绑定 (Binding)
本项目中使用了两种最常用的绑定方式，通过结构体标签（Tag）实现自动化：

*   **Query 参数绑定** (GET 请求):
    在 contest.go 中使用 `c.ShouldBindQuery(&params)`。
    ```go
    type ContestListParams struct {
        Page     int    `form:"page,default=1"` // 对应 URL 中的 ?page=1
        Search   string `form:"search"`         // 对应 URL 中的 ?search=xxx
    }
    ```
*   **JSON Body 绑定** (POST/PUT 请求):
    在 contest.go 中使用 `c.ShouldBindJSON(&req)`。
    ```go
    type AddContestRequest struct {
        Title string `json:"title" binding:"required"` // binding:"required" 自动校验必填
    }
    ```

### 3. 获取路径参数 (Path Parameters)
在 contest.go 和 contest.go 中，使用 `c.Param("id")` 来获取 URL 路由中定义的变量。示例：如果路由是 `/contest/:id`，访问 `/contest/10001` 时，`c.Param("id")` 就会得到 `"10001"`。

### 4. 获取中间件传递的数据 (Context Value)
本项目中通过 `c.Get` 和 `c.GetString` 获取用户信息，这说明该项目配置了 **Auth 中间件**。
```go
// 在 GetContests 中
role := c.GetString("role")    // 获取用户角色
userIDVal, _ := c.Get("userID") // 获取用户 ID
```
这是项目中必须掌握的用法，用于判断当前操作者是否有权限或记录操作记录。

### 5. 生成 JSON 响应
统一使用 `c.JSON(http状态码, 返回内容)`。
*   **`gin.H`**: 它是 `map[string]interface{}` 的快捷缩写，用于快速构建返回的 JSON 对象。
```go
c.JSON(http.StatusOK, gin.H{
    "code":    200,
    "message": "获取成功",
    "data":    gin.H{ "contests": contests },
})
```

### 6. 总结：本项目必须掌握的 Gin 用法清单
1.  **路由与函数的对应**：知道函数是如何挂载到路由上的（通常在 `pkg/routes/` 目录下定义）。
2.  **结构体标签**：
    *   `json:"xxx"`：前端传参的字段名。
    *   `form:"xxx"`：URL Query 的字段名。
    *   `binding:"required"`：让 Gin 帮你做非空校验。
3.  **错误处理逻辑**：代码中大量使用了 `if err != nil { c.JSON(...); return }` 的模式，这在 Gin 中是标准的防守式编程方式。
4.  **状态码使用**：
    *   `http.StatusOK` (200): 成功。
    *   `http.StatusBadRequest` (400): 客户端传参错误。
    *   `http.StatusForbidden` (403): 权限不足。
    *   `http.StatusInternalServerError` (500): 后端代码或数据库报错。