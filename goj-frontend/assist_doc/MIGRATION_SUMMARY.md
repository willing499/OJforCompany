# GOJ 前端改造工作总结

## 改造日期
2026年2月5日

## 改造目标
将 GOJ 前端从通用 Online Judge 系统改造为公司专用的**在线考试子系统**，并与 Tiger Web 公司官网整合。

## 已完成工作

### ✅ 第一步：修改路由为 /exam 前缀

#### 配置文件修改
- **vite.config.ts**: 添加 `base: '/exam/'`
- **router/index.ts**: 设置 `createWebHistory('/exam/')`
- **nginx.conf**: 配置 `/exam` 路径的静态资源和路由规则

#### 硬编码URL修复
- **src/utils/http.ts**: 登录跳转路径改为 `/exam/sign-in`
- **src/components/FooterComponent.vue**: `<a href>` 改为 `<router-link>`

#### 验证清单
- [x] Vite base 路径配置
- [x] Vue Router base 路径配置
- [x] Nginx 反向代理配置
- [x] 修复所有硬编码的 URL 跳转
- [x] 静态资源路径适配

---

### ✅ 第二步：统一 UI 样式基础配置

#### CSS 变量更新
**文件**: `src/assets/base.css`

新增 Tiger 品牌色系：
```css
--tiger-600: #FF6B35   /* 主色 */
--tiger-700: #E85D2F   /* 深色变体 */
--tiger-500: #FF8C61   /* 中等色调 */
--tiger-50: #FFF5F2    /* 浅色背景 */
```

新增 Slate 中性色系：
```css
--slate-900: #0F172A   /* 深文本 */
--slate-700: #334155   /* 次要文本 */
--slate-600: #475569   /* 普通文本 */
... (共8个等级)
```

#### 字体更新
**文件**: `src/assets/main.css`
```css
font-family: 'Inter', 'Noto Sans SC', -apple-system, ...
```

#### 创建文档
- **STYLE_GUIDE.md**: UI 样式统一指南，包含完整的配色规范和设计原则

---

### ✅ 第三步：删减非核心功能

#### 路由删减
删除以下路由（已注释）：
- `/sign-up` - 注册功能（由管理员添加候选人）
- `/problems` - 公开题库
- `/problem/:id` - 题目详情页
- `/discuss/*` - 讨论区所有路由
- `/rank` - 全局排行榜
- `/groups` - 团队功能
- `/profile/:username` - 个人主页
- `/about` - 关于页面

保留核心路由：
- `/` - 首页（考试列表入口）
- `/sign-in` - 登录
- `/contests` - 考试列表
- `/contest/:id` - 考试详情
- `/contest/:contestId/problem/:problemIndex` - 考试题目
- `/submissions` - 提交记录
- `/submission/:id` - 提交详情
- `/settings` - 个人设置
- `/admin/*` - 管理后台全部功能

#### 导航栏精简
**文件**: `src/App.vue`

导航项从 7 个减少到 3 个：
```javascript
navItems = [
  { path: '/', name: '首页' },
  { path: '/contests', name: '考试' },        // 原"比赛"
  { path: '/submissions', name: '测评记录' },  // 原"测评"
]
```

删除功能：
- 题库入口
- 讨论区入口
- 排名入口
- 注册按钮
- 个人主页链接

#### 首页改造
**文件**: `src/views/HomeView.vue`

- 主按钮：`/problems` → `/contests`
- 按钮文案：`GO!` → `进入考试`
- 副标题：`快速、智能的在线评测系统` → `在线考试与代码评测系统`
- 特性卡片：
  - `丰富的题库` → `在线考试`
  - `社区讨论` → `成绩统计`

#### 登录页改造
**文件**: `src/views/auth/SignInView.vue`

- 删除"还没有账号？立即注册"链接

#### Footer 改造
**文件**: `src/components/FooterComponent.vue`

- 删除"关于我们"链接

#### 创建文档
- **FEATURE_CHECKLIST.md**: 功能保留与删除清单

---

### ✅ 第四步：预留考试监控功能接口

#### 创建规范文档
**文件**: `EXAM_MONITOR_SPEC.md`

内容包括：
1. **前端组件设计**
   - `ExamMonitor.vue` - 主监控组件
   - `ScreenRecorder.vue` - 屏幕录制
   - `WebcamMonitor.vue` - 摄像头监控
   - `FocusTracker.vue` - 切屏检测

2. **TypeScript 接口定义**
   - `ExamMonitorProps`
   - `ViolationType` 枚举
   - `FocusEvent` 接口

3. **后端 API 设计**
   - `/api/exam/recording/*` - 录屏相关
   - `/api/exam/webcam/*` - 摄像头相关
   - `/api/exam/violations/*` - 违规记录相关

4. **数据库表设计**
   - `exam_recordings`
   - `exam_webcam_snapshots`
   - `exam_violations`

5. **使用示例和注意事项**

---

## 项目文档结构

新增文档文件：
```
goj-frontend/
├── PROJECT_STRUCTURE.md      # 项目结构与功能说明
├── STYLE_GUIDE.md            # UI 样式统一指南
├── FEATURE_CHECKLIST.md      # 功能清单
└── EXAM_MONITOR_SPEC.md      # 考试监控功能规范
```

---

## 后续工作建议

### 1. 细化 UI 样式调整
虽然已更新 CSS 变量，但组件级样式需要逐个调整：
- 按钮组件（Element Plus 主题定制）
- 表单组件
- 卡片组件
- 导航栏颜色和阴影效果

### 2. 文案统一
全局搜索并替换：
- "比赛" → "考试"
- "参赛" → "开始考试"
- "比赛列表" → "考试列表"

### 3. 功能测试
- 验证所有路由是否正常工作
- 测试 `/exam` 前缀下的资源加载
- 检查删除功能后的残留引用

### 4. 与 Tiger Web 整合
- 配置反向代理，使 Tiger Web (`/`) 和 GOJ (`/exam`) 共存
- 统一两个系统的 Header/Footer
- 共享用户认证状态（如需要）

### 5. 实现监控功能
按照 `EXAM_MONITOR_SPEC.md` 规范逐步实现：
1. 切屏检测（最简单）
2. 摄像头快照
3. 屏幕录制（最复杂）

---

## 技术要点

### 路由配置
```typescript
// vite.config.ts
base: '/exam/'

// router/index.ts
createWebHistory('/exam/')
```

### Nginx 配置
```nginx
location /exam {
    alias /usr/share/nginx/html;
    try_files $uri $uri/ /exam/index.html;
}
```

### CSS 变量使用
```css
/* 使用新的 Tiger 配色 */
--primary-color: var(--tiger-600);
--text-color: var(--slate-700);
```

---

## 风险提示

1. **兼容性**：删除了大量功能，可能存在代码残留引用，需要彻底测试
2. **样式覆盖**：Element Plus 组件库的默认样式需要全局覆盖
3. **部署配置**：需要更新 Docker 和 Nginx 配置
4. **数据迁移**：如果数据库中有旧功能的数据，需要考虑清理或兼容

---

## 参考资料

- [Tiger Web 项目结构说明](../tiger_web/PROJECT_STRUCTURE.md)
- [GOJ Backend API 参考](../goj-backend/API_REFERENCE.md)
- [功能分析和网页整合需求](../功能分析和网页整合.txt)
