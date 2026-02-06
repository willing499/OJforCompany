# GOJ前端项目结构与功能说明

## 1. 项目概述

`goj-frontend` 是 Online Judge 系统的前端部分，基于 Vue 3 + TypeScript 构建。它提供了一个现代化的、响应式的用户界面，服务于普通用户（做题、比赛、交流）和管理员（系统管理、内容维护）。

## 2. 技术栈

*   **核心框架**: Vue 3 (Composition API)
*   **构建工具**: Vite
*   **编程语言**: TypeScript
*   **状态管理**: Pinia (配合 `pinia-plugin-persistedstate` 用于持久化)
*   **路由管理**: Vue Router 4
*   **UI 组件库**: Element Plus
*   **样式/动画**: Animate.css, FontAwesome
*   **数据可视化**: ECharts
*   **编辑器**: Monaco Editor (代码编辑), Quill (富文本编辑)
*   **数学公式**: KaTeX
*   **网络请求**: Axios
*   **依赖管理**: NPM/Yarn/PNPM

## 3. 目录结构

```
goj-frontend/
├── public/                 # 静态资源目录 (favicon, images等)
├── src/                    # 源代码目录
│   ├── api/                # API 接口定义，与后端交互
│   ├── assets/             # 静态资源 (CSS, 图片等)
│   ├── components/         # 公共组件
│   ├── router/             # 路由配置 (index.ts)
│   ├── stores/             # Pinia 状态管理
│   ├── types/              # TypeScript 类型定义
│   ├── utils/              # 工具函数 (日期处理, 通用方法等)
│   ├── views/              # 页面视图组件
│   │   ├── admin/          # 管理后台页面
│   │   ├── auth/           # 认证页面 (登录/注册)
│   │   ├── contest/        # 比赛相关页面
│   │   ├── discuss/        # 讨论区页面
│   │   ├── group/          # 团队/小组页面
│   │   ├── problem/        # 题目相关页面
│   │   ├── rank/           # 排行榜页面
│   │   ├── submission/     # 提交记录页面
│   │   ├── user/           # 用户个人中心
│   │   ├── HomeView.vue    # 首页
│   │   └── ...
│   ├── App.vue             # 根组件
│   ├── main.ts             # 入口文件
│   └── env.d.ts            # 环境变量类型定义
├── index.html              # HTML 模板
├── package.json            # 项目依赖配置
├── tsconfig.json           # TypeScript 配置
├── vite.config.ts          # Vite 配置
└── ...
```

## 4. 详细功能模块说明

### 4.1 普通用户功能 (前台)

#### 核心业务
*   **题目中心 (`/problems`)**:
    *   题目列表展示，支持分页、搜索、难度筛选。
    *   **题目详情 (`/problem/:id`)**: 展示题目描述、输入输出样例、数据范围。
    *   **在线编程**: 集成 Monaco Editor，支持多语言代码编写、提交判题。
*   **比赛系统 (`/contests`)**:
    *   比赛列表，区分进行中、未开始、已结束。
    *   **比赛详情 (`/contest/:id`)**: 比赛题目列表、实时榜单、提交记录。
*   **评测记录 (`/submissions`)**:
    *   查看所有或个人的提交记录。
    *   **提交详情 (`/submission/:id`)**: 查看代码、评测结果（AC/WA等）、运行时间、内存消耗及编译信息。
*   **排行榜 (`/rank`)**:
    *   展示基于 AC 数量或 Rating 的用户排名。

#### 社区与交流
*   **讨论区 (`/discuss`)**: 用户发帖、回复、交流解题思路。
    *   支持 Markdown 和 KaTeX 公式渲染。
*   **团队 (`/groups`)**: 这里可以进行小组管理（目前功能较基础）。

#### 用户中心
*   **认证 (`/sign-in`, `/sign-up`)**: 登录、注册。
*   **个人资料 (`/profile/:username`)**: 展示用户统计信息（AC数、提交图表）、个人简介。
*   **设置 (`/settings`)**: 修改密码、更新个人信息。

### 4.2 管理后台功能 (`/admin`)

只有具备管理员权限的用户才能访问。

*   **仪表盘 (`/admin`)**: 系统概况统计。
*   **题目管理 (`/admin/problem/...`)**:
    *   **新增/编辑题目**: 完整的题目内容编辑。
    *   **题目列表管理**: 上架/下架题目。
    *   **测试数据管理**: 上传和管理题目的测试用例 (Input/Output)。
*   **比赛管理 (`/admin/contest/...`)**:
    *   创建和编辑比赛信息（时间、赛制）。
    *   管理比赛题目。
    *   比赛权限设置。
*   **用户管理 (`/admin/user/...`)**:
    *   **用户列表**: 查看、搜索、管理注册用户。
    *   **角色管理**: 分配管理员权限。
    *   **候选人管理**: 特定招聘或选拔场景的管理。
*   **系统设置 (`/admin/website/...`)**:
    *   网站基础配置（如公告设置等）。

## 5. 核心逻辑与配置

*   **路由拦截**: 在 `src/router/index.ts` 中配置了全局前置守卫：
    *   `requiresAuth`: 拦截未登录访问。
    *   `requiresAdmin`: 拦截非管理员访问 `/admin` 路由。
*   **HTTP 封装**: `src/utils/request.ts` (假设存在) 或直接在 API 模块中封装了 Axios，统一处理请求头（Token）和响应错误。
*   **状态管理**:
    *   `user` store: 存储用户信息、Token、权限状态。
*   **样式定制**: 使用 Element Plus 的主题配置，结合 `src/assets` 下的自定义 CSS。

## 6. 开发与构建

*   **启动开发服务器**: `npm run dev`
*   **构建生产环境代码**: `npm run build`
*   **代码风格检查**: `npm run lint`
