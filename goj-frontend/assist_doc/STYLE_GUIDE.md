# GOJ 前端样式统一指南

## 目标
将 GOJ 前端（考试子系统）的 UI 样式统一到与 Tiger Web 公司官网一致的设计风格。

## 核心样式规范

### 1. 字体设置
```css
font-family: 'Inter', 'Noto Sans SC', sans-serif;
```

### 2. 配色方案
从 Tiger Web 提取的配色规范：

#### 主色调（Tiger 橙红色系）
- **tiger-600**: `#FF6B35` (主色，用于按钮、链接高亮)
- **tiger-700**: `#E85D2F` (深色变体，用于悬停状态)
- **tiger-500**: `#FF8C61` (中等色调)
- **tiger-50**: `#FFF5F2` (浅色背景)

#### 中性色（Slate 灰色系）
- **slate-900**: `#0F172A` (深文本)
- **slate-700**: `#334155` (次要文本)
- **slate-600**: `#475569` (普通文本)
- **slate-400**: `#94A3B8` (辅助文本)
- **slate-300**: `#CBD5E1` (边框)
- **slate-100**: `#F1F5F9` (浅边框)
- **slate-50**: `#F8FAFC` (浅背景)

### 3. 设计原则
- 使用**白色背景** (`#FFFFFF`) 作为主背景
- 使用干净的**卡片式**设计，带轻微阴影
- 圆角样式：`border-radius: 0.5rem` (8px) 或 `0.75rem` (12px)
- 阴影：`box-shadow: 0 1px 3px rgba(0,0,0,0.1)`

### 4. 导航栏样式
- 固定顶部，白色背景半透明 (`backdrop-filter: blur(12px)`)
- 滚动后添加轻微阴影
- 链接颜色：默认 `slate-600`，悬停 `tiger-600`
- Logo 文字大小：`2rem` (32px)

### 5. 按钮样式
#### 主按钮
```css
background: #FF6B35;
color: white;
padding: 0.75rem 2rem;
border-radius: 9999px; /* 完全圆角 */
transition: all 0.3s;
```

#### 次按钮
```css
background: white;
color: #475569;
border: 1px solid #CBD5E1;
```

### 6. 表单元素
- 输入框背景：`#F8FAFC`
- 边框：`1px solid #E2E8F0`
- 聚焦时：`border-color: #FF6B35`, `outline: none`, `box-shadow: 0 0 0 3px rgba(255, 107, 53, 0.1)`

## 需要修改的文件清单

### CSS 文件
- [x] `/src/assets/base.css` - 更新 CSS 变量
- [ ] `/src/assets/main.css` - 更新全局样式
- [ ] 组件样式文件（逐个处理）

### 组件文件
- [ ] 导航栏组件
- [ ] 按钮组件
- [ ] 表单组件
- [ ] 卡片组件

## 实施步骤
1. 更新 CSS 变量定义
2. 修改导航栏样式
3. 更新按钮和表单组件
4. 调整页面布局和卡片样式
5. 测试和微调
