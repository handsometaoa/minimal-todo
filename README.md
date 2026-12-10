<div align="center">

<img src="public/logo.png" width="120" alt="极简待办 Logo" />

# 极简待办 Minimal Todo

> 以桌面贴边挂件的方式记录和处理待办事项 —— 无构建、无框架的 Electron 桌面客户端。

[![Release](https://img.shields.io/github/v/release/handsometaoa/minimal-todo)](https://github.com/handsometaoa/minimal-todo/releases)
[![License](https://img.shields.io/badge/License-个人免费_商用需授权-orange)](#-开源协议)
[![Platform](https://img.shields.io/badge/platform-Windows-blue)](#-平台兼容性)
[![Electron](https://img.shields.io/badge/Electron-33-47848F?logo=electron&logoColor=white)](https://www.electronjs.org/)
[![Node](https://img.shields.io/badge/node-%3E%3D22-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)

**本项目开源，个人使用完全免费；商用须事先取得作者授权。**

[功能特性](#-功能特性) · [下载安装](#-下载安装) · [开发指南](#-开发指南) · [Roadmap](#-roadmap) · [开源协议](#-开源协议)

</div>

## 📖 简介

极简待办是一个无构建、无框架的原生 JavaScript（ES Modules）项目：待办事项支持到期时间、到期提醒弹窗、日期筛选与手动排序；应用以透明贴边条形态常驻屏幕边缘，点击展开为面板，失焦自动收回。数据经 SQLite 落盘本地，用户与会员体系预留标准接口（当前为本地默认实现）。

## 📸 应用预览

**浅色 / 深色模式** —— 点击贴边条展开面板，添加待办、设置到期时间、按日期筛选：

<p align="center">
  <img src="docs/images/panel-light.png" width="300" alt="浅色模式下的待办面板" />
  &nbsp;&nbsp;
  <img src="docs/images/panel-dark.png" width="300" alt="深色模式下的待办面板" />
</p>

**到期提醒** —— 到点弹出置顶不抢焦点的提醒窗，可逐条完成或关闭：

<p align="center">
  <img src="docs/images/reminder-light.png" width="380" alt="到期提醒弹窗（浅色）" />
  &nbsp;&nbsp;
  <img src="docs/images/reminder-dark.png" width="380" alt="到期提醒弹窗（深色）" />
</p>

**首次启动引导** —— 聚光灯逐步高亮输入框、到期按钮、筛选栏与「更多」菜单：

<p align="center">
  <img src="docs/images/onboarding.png" width="320" alt="首次启动引导" />
</p>

**贴边条常驻** —— 36px 透明贴边条停靠屏幕右缘，失焦自动收回，不占用桌面空间：

<p align="center">
  <img src="docs/images/edge-strip.jpg" width="720" alt="贴边条常驻屏幕右缘" />
</p>

## ✨ 功能特性

### 待办管理

- 添加 / 编辑 / 删除 / 完成 / 恢复待办，`全部` 视图支持拖动排序
- 到期时间：快捷预设（今天 / 明天 / 后天 / 下周一，预设时刻可自定义）+ 自定义日期时间面板
- 到期提醒：30 秒轮询，到期弹出置顶不抢焦点的提醒窗；单卡片通知样式按内容自适应高度，支持逐条完成 / 关闭或全部关闭（关闭仅清除本次提醒，不影响待办本身）；已提醒不重复弹
- 过期语义：保存已过期的到期时间不弹提醒（仅提示），改回未来时间自动恢复提醒
- 筛选视图：`全部` / `过期` / `今天` / `明天` / `本周`；筛选视图内按到期时间升序，`全部` 保持手动顺序

### 外观与设置

- 深色 / 浅色 / 跟随系统三种外观模式
- 预设主题色 + 自定义主色 / 辅色
- 数据管理：JSON 导入 / 导出（均走系统文件对话框，不依赖窗口坐标系）、清除完成历史

### 桌面形态

- 透明无边框贴边条（36px）↔ 展开面板（544px），停靠左侧或右侧、支持多显示器选择目标屏幕；启动时自动恢复上次停靠位置
- 失焦自动收回、窗口置顶、单实例锁（重复启动自动聚焦已有实例）
- 系统托盘图标（通知区右下角）：左键显示 / 隐藏侧边条，右键菜单可重新启动 / 退出；Windows 默认把新图标收进「^」折叠区，可在托盘设置里设为常驻；macOS 上图标位于菜单栏右上角，点击直接展开菜单
- 首次启动引导：聚光灯分步高亮输入框、到期按钮、筛选栏与「更多」菜单，自动展开面板，仅首次显示（可跳过）
- 开机自启：设置 → 通用 中开关（Electron 登录项 API，Windows 写注册表 Run 键 / macOS 写登录项，状态以系统为准）
- 到期提醒独立弹窗，数据落盘本地 SQLite（见[存储与用户](#存储与用户)）

### 会员

- SVIP 限时体验中（默认全开，经用户接口读取）；窗口停靠、界面设置、数据管理相关设置为会员能力

## 📦 下载安装

**普通用户**无需配置开发环境，直接从 [GitHub Releases](https://github.com/handsometaoa/minimal-todo/releases) 下载最新安装包：

| 平台    | 安装包                            | 说明                                                            |
| ------- | --------------------------------- | --------------------------------------------------------------- |
| Windows | `MinimalTodo-Setup-<version>.exe` | NSIS 安装向导，双击安装（产物名用英文，避免中文文件名下载丢失） |
| macOS   | `MinimalTodo-<version>-arm64.dmg` | Apple Silicon（M 系列芯片），打开 DMG 将应用拖入「应用程序」    |

> macOS 安装包未做开发者签名公证，首次打开若提示「已损坏，无法打开」或「无法验证开发者」，任选其一：
>
> 1. 在「系统设置 → 隐私与安全性」底部点击「仍要打开」；
> 2. 终端执行 `xattr -d com.apple.quarantine "/Applications/极简待办.app"` 后重新打开。

> 💡 项目开源，**个人使用完全免费**；安装包附带 SHA256 校验码（`SHA256SUMS`），可在下载后自行校验完整性。

## 🛠️ 开发指南

### 环境要求

- [Node.js](https://nodejs.org/) ≥ 22（开发工具链要求）
- 无需构建步骤

```bash
# 克隆仓库
git clone https://github.com/handsometaoa/minimal-todo.git
cd minimal-todo

# 安装依赖（postinstall 会自动对齐 better-sqlite3 的 Electron ABI）
npm install

# 启动
npm start
```

启动后屏幕右缘出现贴边条，点击展开面板；设置页可切换停靠边与目标屏幕。

### 常用命令

| 命令                     | 说明                                                          |
| ------------------------ | ------------------------------------------------------------- |
| `npm start`              | 启动 Electron 桌面客户端                                      |
| `npm run rebuild:native` | 针对 Electron ABI 重建 better-sqlite3（postinstall 自动执行） |
| `npm run lint`           | ESLint 检查                                                   |
| `npm run lint:fix`       | ESLint 自动修复                                               |
| `npm run format`         | Prettier 全量格式化                                           |
| `npm run format:check`   | Prettier 格式校验                                             |
| `npm run check`          | lint + 格式校验 + 模块引用检查（提交前跑这个）                |
| `npm run dist:win`       | 打包 Windows 安装包（NSIS `.exe`，输出到 `dist/`）            |
| `npm run dist:mac`       | 打包 macOS 安装包（`.dmg`，仅 arm64，仅 macOS 可执行）        |

### 项目结构

```
├── package.json              # 应用清单与脚本
├── electron/
│   ├── main.cjs              # 主进程：贴边窗口布局、提醒窗、数据库 IPC、屏幕枚举
│   ├── database.cjs          # SQLite：schema/迁移/DAO（better-sqlite3，WAL）
│   └── preload.cjs           # 渲染进程桥：contextBridge 暴露 window.sidebarHost（含 host.db）
├── public/
│   ├── sidebar.html          # 主面板页面（贴边条 + 展开面板）
│   └── reminder.html         # 到期提醒弹窗页面
├── src/
│   ├── app.js                # 渲染进程入口
│   ├── scripts/
│   │   ├── main.js           # 初始化、事件绑定、提醒轮询循环
│   │   ├── core.js           # 状态、加载/持久化、筛选/排序、主题、工具函数
│   │   ├── ui.js             # 视图渲染与交互
│   │   ├── todo-actions.js   # 待办增删改、到期时间编辑（操作级持久化）
│   │   ├── settings-actions.js / membership-actions.js / data-transfer.js / onboarding.js
│   │   ├── reminder.js       # 提醒窗页面逻辑
│   │   ├── storage/          # 仓库层：SQLite（Electron）/ localStorage（浏览器兜底）
│   │   └── user/             # 用户接口：本地默认实现（可替换远程实现）
│   └── styles/styles.css
├── scripts/
│   ├── check-modules.mjs     # 模块引用完整性检查
│   └── verify-db.cjs         # 数据库独立验证（建库/迁移/DAO/持久化）
└── docs/storage-api.md       # 存储模型、仓库接口与用户接口文档
```

### 架构说明

#### 进程与通道

- **主进程**（`electron/main.cjs`）：负责窗口生命周期与宿主能力——贴边布局算法（`todo-sidebar:layout`）、输入法置顶层联动（`todo-sidebar:typing`）、提醒弹窗链路（`todo-reminder:show/ready/empty/dismiss/complete/resize`）、屏幕枚举、系统通知与数据导入导出
- **数据通道**（`ipcMain.handle`，异步 invoke）：`app-data:bootstrap` 一次拉全量；`todos:create/update/complete/restore/delete/reorder/bulk-replace`、`completed:clear-expired`、`settings:set`、`user:update-profile`、`device:get/set`；`host:export-file` / `host:import-file` 走系统文件对话框
- **渲染进程**：页面代码通过 `window.sidebarHost`（`electron/preload.cjs` 经 contextBridge 暴露）调用宿主能力与 `host.db` 数据接口

#### 存储与用户

- **存储**：SQLite（`electron/database.cjs`，better-sqlite3 + WAL），库文件 `userData/app-data/minimal-todo.db`；数据模型含 `users / memberships / todos / settings / meta`，待办以单表 `status` 区分进行中与已完成。渲染层经仓库接口（`src/scripts/storage/`）操作级持久化，操作即落库
- **用户**：`src/scripts/user/` 定义统一用户接口（`getProfile / getMembershipStatus / updateProfile / login / logout`），当前为本地默认实现（本地用户 + SVIP 限时体验），后续对接真实用户仅替换工厂实现
- **历史迁移**：旧 JSON 文件存储（1.0.0/1.0.1 的 `userData/storage`）首次建库时自动导入并备份，详见 [docs/storage-api.md](docs/storage-api.md)

## 🖥️ 平台兼容性

- **Windows**：主要支持与验证平台，完整能力可用
- **macOS**：支持 Apple Silicon（M 系列芯片），安装包随版本发布（未签名，首次打开见上方 Gatekeeper 说明）；Intel Mac 暂不支持
- **Linux**：暂不支持。代码层面保持跨平台（Electron 与原生 API 均跨平台），后续按需支持

## 🚀 打包发布

- **Windows**：`npm run dist:win` 本地构建，产物 `dist/MinimalTodo-Setup-<version>.exe`（NSIS 安装向导，带品牌侧边图、可选安装目录、创建桌面快捷方式；侧边图源文件 `build/installerSidebar.bmp`，可用 `npx electron scripts/render-installer-assets.cjs` 重新生成）
- **macOS**：CI（macos-latest）随版本自动构建，产物 `MinimalTodo-<version>-arm64.dmg`；本地构建需在 Mac 上执行 `npm run dist:mac`。无开发者证书，`build.mac.identity` 设为 `"-"` 做 ad-hoc 签名（Apple Silicon 要求二进制带有效签名，否则启动被内核拒绝）
- 国内网络构建时若工具链下载超时，设置镜像：
  `ELECTRON_BUILDER_BINARIES_MIRROR=https://npmmirror.com/mirrors/electron-builder-binaries/`

## 📐 开发规范

- 代码风格由 ESLint + Prettier 强约束（4 空格缩进、单引号、分号），`.editorconfig` 统一编辑器行为
- 提交前执行 `npm run check`，确保 lint、格式、模块引用三项全绿
- 提交信息使用中文，格式 `feat: xxx` / `fix: xxx` / `chore: xxx`

## 🗺️ Roadmap

- [ ] 接入真实用户体系（用户接口已就绪，替换 `src/scripts/user/` 工厂实现）
- [ ] 基于用户体系接入云同步（数据模型已预留 `user_id` / `updated_at`）
- [x] macOS 支持（Apple Silicon DMG 随版本发布，CI 已恢复；Intel Mac 暂不支持）

## 🤝 参与贡献

欢迎提交 [Issue](https://github.com/handsometaoa/minimal-todo/issues) 反馈问题或提出建议；贡献代码请 Fork 仓库后提交 Pull Request，并遵循[开发规范](#-开发规范)。

## 📄 开源协议

本项目源代码公开，基于自定义许可协议发布（完整条款见 [LICENSE](LICENSE)）：

- **个人使用完全免费** —— 学习、日常使用、修改均无需授权
- **商用须取得作者同意** —— 任何商业用途（出售、捆绑、集成到商业产品或服务、营利性组织内部部署、二次开发后商用等）须事先通过邮箱 `2216662881@qq.com` 取得作者书面授权
- 再分发须保留原作者版权声明，注明项目来源，不得冒称原创
