# 项目上下文

### 版本技术栈

- **Framework**: Next.js 16 (App Router)
- **Core**: React 19
- **Language**: TypeScript 5
- **UI 组件**: shadcn/ui (基于 Radix UI)
- **Styling**: Tailwind CSS 4

## 目录结构

```
├── public/                 # 静态资源
├── scripts/                # 构建与启动脚本
│   ├── build.sh            # 构建脚本
│   ├── dev.sh              # 开发环境启动脚本
│   ├── prepare.sh          # 预处理脚本
│   └── start.sh            # 生产环境启动脚本
├── src/
│   ├── app/                # 页面路由与布局
│   ├── components/ui/      # Shadcn UI 组件库
│   ├── hooks/              # 自定义 Hooks
│   ├── lib/                # 工具库
│   │   └── utils.ts        # 通用工具函数 (cn)
│   └── server.ts           # 自定义服务端入口
├── next.config.ts          # Next.js 配置
├── package.json            # 项目依赖管理
└── tsconfig.json           # TypeScript 配置
```

- 项目文件（如 app 目录、pages 目录、components 等）默认初始化到 `src/` 目录下。

## 包管理规范

**仅允许使用 pnpm** 作为包管理器，**严禁使用 npm 或 yarn**。
**常用命令**：
- 安装依赖：`pnpm add <package>`
- 安装开发依赖：`pnpm add -D <package>`
- 安装所有依赖：`pnpm install`
- 移除依赖：`pnpm remove <package>`

## 开发规范

### 编码规范

- 默认按 TypeScript `strict` 心智写代码；优先复用当前作用域已声明的变量、函数、类型和导入，禁止引用未声明标识符或拼错变量名。
- 禁止隐式 `any` 和 `as any`；函数参数、返回值、解构项、事件对象、`catch` 错误在使用前应有明确类型或先完成类型收窄，并清理未使用的变量和导入。

### next.config 配置规范

- 配置的路径不要写死绝对路径，必须使用 path.resolve(__dirname, ...)、import.meta.dirname 或 process.cwd() 动态拼接。

### Hydration 问题防范

1. 严禁在 JSX 渲染逻辑中直接使用 typeof window、Date.now()、Math.random() 等动态数据。**必须使用 'use client' 并配合 useEffect + useState 确保动态内容仅在客户端挂载后渲染**；同时严禁非法 HTML 嵌套（如 <p> 嵌套 <div>）。
2. **禁止使用 head 标签**，优先使用 metadata，详见文档：https://nextjs.org/docs/app/api-reference/functions/generate-metadata
   1. 三方 CSS、字体等资源可在 `globals.css` 中顶部通过 `@import` 引入或使用 next/font
   2. preload, preconnect, dns-prefetch 通过 ReactDOM 的 preload、preconnect、dns-prefetch 方法引入
   3. json-ld 可阅读 https://nextjs.org/docs/app/guides/json-ld

## UI 设计与组件规范 (UI & Styling Standards)

- 模板默认预装核心组件库 `shadcn/ui`，位于`src/components/ui/`目录下
- Next.js 项目**必须默认**采用 shadcn/ui 组件、风格和规范，**除非用户指定用其他的组件和规范。**

## 人生之书：业务结构

- `src/components/life-book-app.tsx`：应用外壳、导航、本地故事状态、字号偏好与帮助弹窗。
- `src/components/dashboard.tsx`：首页、每日口述问题、最近故事与章节入口。
- `src/components/chapters-view.tsx`：六个人生章节及对应引导问题。
- `src/components/stories-view.tsx`：故事搜索、章节筛选、编辑与删除。
- `src/components/story-dialog.tsx`：真实 MediaRecorder 录音、文字整理、照片压缩与保存。
- `src/components/memory-book.tsx`：纪念册翻页、原声播放及独立打印书页。
- `src/lib/life-book.ts`：章节、引导问题、示例故事与共享类型。
- `src/lib/audio-storage.ts`：录音 Blob 的 IndexedDB 持久化。
- `DESIGN.md`：长辈友好、温暖书籍感的长期设计规范，修改 UI 前必须先阅读。

## 数据与隐私边界

- 当前是纯前端本地原型，无 API 路由、云同步、AI 转写或账号系统。
- 故事元数据、文字和压缩照片存储于 `localStorage` 的 `life-book-stories-v1`；录音存储于 IndexedDB 的 `life-book-audio`。
- 示例故事用于首次体验，新增和编辑内容来自真实用户操作。不得伪造录音、转写或云端保存成功状态。
- 照片在客户端压缩为 JPEG Data URL；大量照片可能触及浏览器存储上限，应保留明确错误提示。

## 验证命令

- 类型检查：`pnpm ts-check`
- ESLint：`pnpm lint --quiet`
- CSS：`pnpm lint:style`
- 生产构建：`pnpm build`
- 当前无后端接口，无需接口冒烟测试。录音功能需在支持 MediaRecorder 的浏览器中授权麦克风后进行端侧验证。
