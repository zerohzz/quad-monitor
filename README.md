# Quad Monitor

Local 2x2 dashboard for monitoring multiple web usage pages at once.

## English

### Features

- 2x2 layout with 4 independent panes
- Per-pane refresh and global refresh
- Desktop mode (recommended): single window, no iframes, works better for sites like `claude.ai`
- Web mode fallback: popup-grid support for iframe-blocked sites
- URL settings persist in local storage

### Project Structure

```text
quad-monitor/
├─ src/
│  ├─ electron/
│  │  ├─ main.js
│  │  ├─ preload.js
│  │  └─ renderer/
│  │     ├─ desktop.html
│  │     └─ desktop.js
│  └─ web/
│     └─ index.html
├─ scripts/
│  ├─ start-desktop.sh
│  └─ start-web.sh
├─ start-desktop.sh
├─ start.sh
├─ package.json
├─ package-lock.json
├─ README.md
└─ LICENSE
```

### Start (Recommended: Desktop Mode)

```bash
cd /home/alexhuang/projects/quad-monitor
./start-desktop.sh
```

On first run, it installs Electron dependencies (`npm install`) and launches the desktop app.

### Start (Web Mode)

```bash
cd /home/alexhuang/projects/quad-monitor
./start.sh
```

Web mode opens local `src/web/index.html`.

### Development Commands

```bash
npm run desktop
npm run start:desktop
npm run start:web
npm run check
```

### Notes

- If a site blocks iframes (`X-Frame-Options` / `CSP frame-ancestors`), prefer desktop mode.
- In WSL, `start.sh` prefers `wslview` if available.

## 中文

### 功能

- 四宫格（2x2）同时展示 4 个页面
- 支持单格刷新和全部刷新
- 桌面模式（推荐）：单窗口四宫格，不依赖 iframe，更适合 `claude.ai` 这类站点
- 网页模式兜底：可用弹窗四宫格处理禁止 iframe 的站点
- URL 配置会保存在本地存储

### 项目结构

```text
quad-monitor/
├─ src/
│  ├─ electron/
│  │  ├─ main.js
│  │  ├─ preload.js
│  │  └─ renderer/
│  │     ├─ desktop.html
│  │     └─ desktop.js
│  └─ web/
│     └─ index.html
├─ scripts/
│  ├─ start-desktop.sh
│  └─ start-web.sh
├─ start-desktop.sh
├─ start.sh
├─ package.json
├─ package-lock.json
├─ README.md
└─ LICENSE
```

### 启动（推荐：桌面模式）

```bash
cd /home/alexhuang/projects/quad-monitor
./start-desktop.sh
```

首次运行会自动安装 Electron 依赖（`npm install`），然后启动桌面应用。

### 启动（网页模式）

```bash
cd /home/alexhuang/projects/quad-monitor
./start.sh
```

网页模式会打开本地 `src/web/index.html`。

### 开发命令

```bash
npm run desktop
npm run start:desktop
npm run start:web
npm run check
```

### 说明

- 如果站点禁止 iframe（`X-Frame-Options` / `CSP frame-ancestors`），优先使用桌面模式。
- 在 WSL 环境下，`start.sh` 会优先使用 `wslview` 打开页面。
