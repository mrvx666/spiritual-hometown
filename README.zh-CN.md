<p align="right">
  <a href="./README.md">English</a> | <strong>简体中文</strong>
</p>

<p align="center">
  <img src="./docs/media/cover_github_16x9.jpg" alt="测测你的精神籍贯 封面" width="100%" />
</p>

<p align="center">
  <img src="./docs/media/icon.png" alt="测测你的精神籍贯 图标" width="96" />
</p>

<h1 align="center">测测你的精神籍贯</h1>

<p align="center">
  <strong>测测你的灵魂到底属于哪座小城</strong>
</p>

<p align="center">
  <img alt="Version" src="https://img.shields.io/badge/version-v2.8-FF2442?style=flat-square" />
  <img alt="Architecture" src="https://img.shields.io/badge/architecture-%E5%8D%95%E4%BB%93%E5%8F%8C%E7%89%88%20%C2%B7%20%E7%B4%A0%E6%9D%90%E8%A7%A3%E8%80%A6-FFB84D?style=flat-square" />
  <img alt="Offline H5" src="https://img.shields.io/badge/runtime-%E7%BA%AF%E7%A6%BB%E7%BA%BF%20H5%20%2F%20%E5%B0%8F%E7%BA%A2%E4%B9%A6%E5%B0%8F%E5%B7%A5%E5%85%B7-16B89A?style=flat-square" />
  <a href="https://github.com/mrvx666/china-102-cities-pixel-art">
    <img alt="Assets" src="https://img.shields.io/badge/assets-china--102--cities--pixel--art-1F2329?style=flat-square" />
  </a>
  <img alt="License" src="https://img.shields.io/badge/license-MIT-475467?style=flat-square" />
</p>

---

## ✨ 项目简介

**《测测你的精神籍贯》** 是一款专为 **小红书小工具（纯离线 H5 容器）** 打造的轻量化互动测试应用。

不用填身份证，也不用看星座。通过 6～14 道贴近日常的「干饭灵魂 / 嘴替暗号 / 体感暴击 / 出厂设置 / 人间烟火 / 过节画风」生活特征题，实时计算你的全国 **34 省灵魂坐标与混血成分占比**，并在刮刮卡揭晓后为你匹配一座最适合出发的 **天选宝藏小城**（覆盖全国 34 省共 102 座城市，一城一画定制 16-bit 像素明信片与仿真登机牌、火车票，外加 3 天 2 晚攻略），支持一键生成 3:4 高清晒图并直接唤起小红书发笔记。

---

## 🧩 架构设计：单仓统一源码 + 素材库构建期解耦

小红书小工具运行在**纯离线 H5 容器**中，容器 CSP 严格禁止运行时访问任何外部 `http(s)://` 图片或脚本（包括 GitHub Raw / CDN）。因此本项目采用 **「代码仓库解耦 + 构建期自动拉取组装」** 架构：

- **业务仓库只存纯源码（`src/`）**：不再提交 102 张 `.webp` 图片或 1.9 MiB 像素数据包，保持仓库轻盈干净。
- **外部素材独立维护**：视觉素材统一引用独立开源素材库 [**`mrvx666/china-102-cities-pixel-art`**](https://github.com/mrvx666/china-102-cities-pixel-art)，版本锁定在 [`assets.lock.json`](./assets.lock.json)。
- **零依赖 Node 构建流（Node ≥ 18，无需安装 `git` 或 `npm install`）**：
  - [`scripts/sync-assets.mjs`](./scripts/sync-assets.mjs) 直接通过 GitHub Tarball 下载并缓存素材到本地 `.cache/assets/`，自动校验 102 城完整性（亦支持 `--local-dir` 离线同步）。
  - [`scripts/build.mjs`](./scripts/build.mjs) 从同一套 `src/` 源码一键组装并打包出**两份小红书离线 `.zip`**，均满足平台合规要求：
    - **HD WebP 版**：自动将 `webp/c001_城市_地标.webp` 规范映射为 `images/c001.webp`。
    - **16-bit 纯代码版**：原样引入素材库 `code16bit/player.js` + `code16bit/data.all.js`，`src/app.js` 原生对接 `China102Pixel.createPlayer()` 按需懒加载播放动态像素画。

```text
mrvx666/china-102-cities-pixel-art (GitHub Tarball)
                 │  node scripts/sync-assets.mjs
                 ▼
          .cache/assets/  (本地缓存 · gitignored)
                 │
   src/ (唯一源码) ┼──► npm run build:hd    ──► dist/hd/        ──► releases/*_hd_v2.8.zip
                 └──► npm run build:pixel ──► dist/code16bit/ ──► releases/*_code16bit_v2.8.zip
```

---

## 🎯 核心玩法与特性（v2.8）

- **147 题高区分度生活特征题库**：内置贝叶斯概率更新、邻省区分（`pairTargets`）与早停收敛机制，覆盖全国 34 个省级行政区，同时包含全选「纯路人」触发的「神秘地球公民」彩蛋结局。
- **仪式感刮刮卡 + 100% 精神成分报告**：答完触发刮刮卡揭晓主籍贯与三省混血公式（Top 3 + 其余省份构成明细），生成专属人格称号、稀有度与毒舌侦探吐槽。
- **「反差逃离 ⇄ 同频老家」双模式天选之城**：基于 7 大地理大区反差矩阵与低概率加权推荐跨省宝藏小城，支持左右滑卡切城与一键切换同频老家模式。
- **三联收藏级旅行票根 + 3 天 2 晚攻略**：每座小城配备 **像素明信片 / 仿真登机牌 / 仿真火车票** 三切视图，完整收录 102 城地标、推荐时节、民航三字码、火车/客运站落点、2 项地道特产参考价与三日微路线。
- **极速 3:4 晒图与小红书直发笔记**：
  - 后台空闲自动预渲染 Canvas 并预写临时文件（`sharePrepCache` LRU 缓存 + JPEG 极速编码），点击按钮几乎零延迟。
  - 统一预览弹窗提供 **「📝 立即发送笔记（`postNote`）」**、**「💾 保存图片（`saveImageToPhotosAlbum`）」**、**「📋 全选文案 & 点击标题单独全选」**，并按混血比例 / 票种自动匹配 ≤ 20 字高传播感小红书标题。
- **纯离线容器全合规**：零外部网络请求、无内联 `<script>`、无 `type="module"`、无被禁剪贴板/定位/Worker API，适配移动端安全区（`viewport-fit=cover`）与 Chrome / WebView 61+。

---

## ⚖️ 双构建版本对比

两版均由同一套 `src/` 构建产出，业务逻辑完全一致：

| 对比维度 | HD WebP 版（`npm run build:hd`） | 16-bit 纯代码版（`npm run build:pixel`） |
| :--- | :--- | :--- |
| 画面形态 | 102 张定制 `480×270` HD WebP 静态像素插画（一城一画） | 纯代码 `China102Pixel` 引擎（`192×108` 48 色索引 + RLE 无损流 + 9 种环境微动效） |
| 核心运行时 | `index.html` + `style.css` + `questions_147.js` + `app.js`（约 455 KB） | 完全同源（约 455 KB） |
| 视觉素材来源 | 同步自素材库 `webp/` → 映射为 `images/c001.webp ~ c102.webp`（约 2.28 MiB） | 同步自素材库 `code16bit/player.js`（13.4 KiB）+ `data.all.js`（1.89 MiB，懒加载） |
| 最终 `.zip` 体积 | **2.42 MiB**（106 个文件） | **1.26 MiB**（6 个文件，0 审计警告） |
| 加载与性能策略 | 答题第 3 题起静默预加载候选省 WebP；票根页滑窗预加载 | 离屏画布 LRU 缓存；尊重 `prefers-reduced-motion`，切后台自动暂停动画 |

---

## 📂 目录结构

```text
spiritual-hometown/
├── src/                        # 唯一业务源码（HD / 16-bit 双版完全共用）
│   ├── index.html              # 离线入口模板
│   ├── style.css               # 全量样式表（含安全区与长站名自适应）
│   ├── questions_147.js        # 34 省 × 147 道动态特征题库
│   └── app.js                  # 答题引擎、刮刮卡、102 城数据、三联票根、晒图与发笔记
├── scripts/
│   ├── sync-assets.mjs         # 零依赖 Node 素材同步脚本（GitHub Tarball / 本地目录）
│   ├── build.mjs               # 零依赖双版组装 + 小红书合规 ZIP 打包脚本
│   └── dev-server.mjs          # 零依赖本地静态预览服务器
├── docs/
│   └── media/                  # 小红书上架物料与展示图（icon.png / cover_xhs_3x4.png / cover_github_16x9.jpg）
├── assets.lock.json            # 外部素材库版本锁定（mrvx666/china-102-cities-pixel-art）
├── package.json                # 命令脚本入口（无任何第三方依赖）
├── CHANGELOG.md                # v2.0 ~ v2.8 完整更新日志与 Roadmap
├── README.md                   # English Documentation（默认）
├── README.zh-CN.md             # 简体中文说明文档
└── LICENSE                     # MIT License

# 以下目录在构建时自动生成，已加入 .gitignore，不提交到 Git 仓库：
├── .cache/assets/              # 同步缓存的外部素材库文件
├── dist/
│   ├── hd/                     # 组装完成的高清 WebP 版静态包目录
│   └── code16bit/              # 组装完成的 16-bit 纯代码版静态包目录
└── releases/                   # 可直接上传小红书创服平台的 .zip 发布包
```

---

## 🚀 快速开始（同步素材 / 构建打包 / 本地预览）

环境要求：**Node.js ≥ 18**（零第三方依赖，**不需要 `npm install`，也不需要安装 `git`**）。

### 1. 一键同步素材并打包双版本小红书 `.zip`

```bash
# 同时构建 HD WebP 版与 16-bit 纯代码版，并产出 releases/*.zip
npm run build

# 或仅构建单个版本
npm run build:hd       # -> dist/hd/ + releases/spiritual_hometown_102unique_hd_v2.8.zip
npm run build:pixel    # -> dist/code16bit/ + releases/spiritual_hometown_102cities_code16bit_v2.8.zip
```

### 2. 素材同步进阶参数

```bash
# 仅同步并校验素材（默认按 assets.lock.json 锁定的 commit 拉取，命中缓存自动跳过）
npm run sync

# 强制拉取素材库 main 分支最新版本
npm run sync:latest

# 指定素材库分支 / Tag / Commit，或直接从本机已克隆目录离线同步
node scripts/sync-assets.mjs --ref=v1.0.0 --force
node scripts/sync-assets.mjs --local-dir=../china-102-cities-pixel-art
```

### 3. 本地预览

先执行 `npm run build`（或对应单版本构建），再启动本地预览服务器：

```bash
npm run dev:hd      # 浏览器打开 http://127.0.0.1:8765/（HD WebP 版）
npm run dev:pixel   # 浏览器打开 http://127.0.0.1:8766/（16-bit 动态代码版）
```

> 建议在浏览器开发者工具中切换移动端视口（如 `390×844`）体验最佳布局。

---

## 📦 小红书小工具上架信息与真机验收清单

`npm run build` 产出的 `releases/*.zip` 已确保 `index.html` 直接位于压缩包根目录、全部路径为标准 POSIX `/`，且自动排除 `README*.md`、`docs/`、`scripts/`、`.cache/` 等非运行文件。

- **小工具名称**：`测测你的精神籍贯`
- **一句话简介**：`测测你的灵魂到底属于哪座小城`
- **上架视觉物料**：已预置在 [`docs/media/`](./docs/media/)
  - 应用图标（1:1）：[`docs/media/icon.png`](./docs/media/icon.png)
  - 小红书竖版封面（3:4）：[`docs/media/cover_xhs_3x4.png`](./docs/media/cover_xhs_3x4.png)
  - 仓库横版封面（16:9）：[`docs/media/cover_github_16x9.jpg`](./docs/media/cover_github_16x9.jpg)
- **真机验收建议**：上传 `.zip` 至小红书创服平台后，建议依次在 **平台模拟器 → Android 真机扫码 → iOS 真机扫码** 完成完整链路验证（答题 → 刮刮卡 → 成分报告 → 滑卡切城 → 三联票根 → 保存图片与发笔记唤起）。

---

## 🗺️ 更新日志与 Roadmap（TODO）

完整版本演进记录见 [`CHANGELOG.md`](./CHANGELOG.md)。

### 后续版本规划（TODO）

- [ ] **用户头像与昵称接入（待小红书小工具官方开放 API 后补全）**
  - 当前小红书小工具公开 JS API 暂未提供普通场景的用户头像与昵称读取能力，且离线容器禁止直接联网拉取外链图片。
  - 待官方开放合规用户信息读取接口后，补齐授权与本地降级，并在 **3:4 精神籍贯成分结果图** 与 **明信片 / 登机牌 / 火车票** 晒图画布中自动嵌入用户圆形头像与昵称署名。

---

## 📄 开源协议与致谢

- 本仓库业务源码与构建脚本采用 [**MIT License**](./LICENSE) 开源。
- 102 城像素地标画与 16-bit 播放器来自独立素材仓库 [**`mrvx666/china-102-cities-pixel-art`**](https://github.com/mrvx666/china-102-cities-pixel-art)，同步构建后请遵循其原始协议（代码 `MIT` / 美术素材 `CC-BY-4.0`）。
