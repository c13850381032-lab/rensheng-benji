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

## 人生本记：业务结构

- `src/components/life-book-app.tsx`：应用外壳、十章导航、已确认故事状态、称呼设置与核对页会话。
- `src/components/dashboard.tsx`：首页、口述问题、最近故事与十章入口；不得加入人生完成率。
- `src/components/chapters-view.tsx`：十章及每章四个预设引导问题。
- `src/components/stories-view.tsx`：故事搜索、章节筛选、编辑与删除。
- `src/components/story-dialog.tsx`：访谈对话、真实 MediaRecorder 录音、换题跳过、整理请求与四轮/250 字温和提示。
- `src/components/story-review.tsx`：宽屏左右分栏核对页；左侧编辑与只读原话，右侧三步结果、实体、保真度及待确认清单。
- `src/components/settings-view.tsx`：可选称呼与主动载入两篇示范故事。
- `src/components/memory-book.tsx`：纪念册翻页、原声播放及独立打印书页。
- `src/lib/life-book.ts`：十章、引导问题、AI 处理结果类型与主动载入的示范故事。
- `src/lib/audio-storage.ts`：录音 Blob 的 IndexedDB 持久化；`src/lib/photo.ts` 负责照片压缩。
- `src/server/llm.ts`：扣子内置 LLM SDK 的流式调用、JSON 解析与类型收窄。
- `src/app/api/guide/route.ts`：真实访谈追问接口，temperature=0.4，失败时返回下一道预设题。
- `src/app/api/story/route.ts`：显式串行 IE（0.1）→ 初稿（0.2）→ Verifier（0.1），异常时返回原话汇集。
- `DESIGN.md`：长辈友好、温暖书籍感与 AI 核对体验的长期设计规范，修改 UI 前必须先阅读。

## 数据与隐私边界

- 故事元数据、编辑文字和压缩照片存储于 `localStorage` 的 `life-book-stories-v2`；录音存储于 IndexedDB 的 `life-book-audio`。
- 默认人物称呼与故事均为空。两篇示范故事只能在设置中由用户主动载入，不得恢复为默认内容。
- 原始讲述只由 `role=user` 的回答汇集，编辑正文不得覆盖原始讲述；访谈员提问不能进入事实来源。
- 未点击“确认并珍藏”的 AI 初稿不得进入故事库或纪念册。
- LLM 必须经后端真实调用，禁止 Mock 模型结果；异常时只能回退到预设问题或用户原话，不得伪造整理与核查成功。
- 照片在客户端压缩为 JPEG Data URL；大量照片可能触及浏览器存储上限，应保留明确错误提示。
- 当前无云同步、账号系统或自动语音转写，录音仅作为原声附件保存。

## 验证命令

- 类型检查：`pnpm ts-check`
- ESLint：`pnpm lint --quiet`
- CSS：`pnpm lint:style`
- 生产构建：`pnpm build`
- 必须对 `POST /api/guide` 与 `POST /api/story` 逐一执行真实接口冒烟测试，并核对业务字段而非仅看 HTTP 200。
- 录音功能需在支持 MediaRecorder 的浏览器中授权麦克风后进行端侧验证。
