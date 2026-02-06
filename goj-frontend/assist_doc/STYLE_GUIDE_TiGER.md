# TiGER 项目前端UI风格调查报告

## 1. 概述
本报告旨在分析公司项目 `tiger_web` 的前端视觉体系，主要针对其色彩系统（Color Palette）、字体规范及组件样式进行提取，以便于将 `OnlineJudge-GOJ` 项目的前端风格进行统一化改造。

调查对象：`tiger_web` 前端项目
分析文件：
- `tiger_web/app/Services.html` (核心色彩定义)
- `tiger_web/app/index.css` (全局样式)
- `tiger_web/app/pages/admin/ContactMessages.tsx` (组件使用示例)

---

## 2. 核心色彩系统 (Color System)

TiGER 使用了一套基于 Tailwind CSS 扩展的蓝色系与 Slate 灰色系配色方案。

### 2.1 品牌主色 (Brand Colors)
TiGER 的核心品牌色为不同深度的蓝色，具有科技感与商务属性。

| 颜色名称 | 变量名/类名 | HEX 色值 | RGB 参考 | 建议用途 |
| :--- | :--- | :--- | :--- | :--- |
| **Primary Brand** | `tiger-600` | **#0284c7** | `rgb(2, 132, 199)` | **主要按钮背景**、链接、选中状态、最重要的视觉引导 |
| **Brand Light** | `tiger-400` | **#36b2fa** | `rgb(54, 178, 250)` | 悬停(Hover)高亮、图标装饰、次级强调 |
| **Brand Dark** | `tiger-700` | **#0369a1** | `rgb(3, 105, 161)` | 按钮点击态(Active)、深色背景上的文字 |
| **Deep Navy** | `tiger-900` | **#0c4a6e** | `rgb(12, 74, 110)` | 侧边栏背景、页脚背景、深色模式主背景 |
| **Deepest** | `tiger-950` | **#082f49** | `rgb(8, 47, 73)` | 极深背景、渐变末端 |

### 2.2 背景色 (Backgrounds)
| 颜色名称 | 变量名/类名 | HEX 色值 | 建议用途 |
| :--- | :--- | :--- | :--- |
| **Page Base** | `tiger-50` | **#f0f7ff** | 浅色模式下的页面底色（替代纯白，更柔和） |
| **Surface** | `white` | **#ffffff** | 卡片、弹窗、内容区域背景 |
| **Divider** | `slate-200` | **#e2e8f0** | 分割线、边框颜色 |

### 2.3 功能色 (Functional Colors)
基于项目中的组件使用情况推断：
| 语义 | 推荐色值 | 备注 |
| :--- | :--- | :--- |
| **成功 (Success)** | `#10b981` (Emerald-500) | 保持通用绿色，避免与品牌蓝混淆 |
| **警告 (Warning)** | `#f59e0b` (Amber-500) | 标准警告色 |
| **错误 (Error)** | `#ef4444` (Red-500) | 错误提示、删除按钮 |
