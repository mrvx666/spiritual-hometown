<p align="right">
  <strong>English</strong> | <a href="./README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <img src="./docs/media/cover_github_16x9.jpg" alt="Spiritual Hometown Cover" width="100%" />
</p>

<p align="center">
  <img src="./docs/media/icon.png" alt="Spiritual Hometown Icon" width="96" />
</p>

<h1 align="center">Spiritual Hometown (测测你的精神籍贯)</h1>

<p align="center">
  <strong>Discover which hidden Chinese city your soul truly belongs to</strong>
</p>

<p align="center">
  <img alt="Version" src="https://img.shields.io/badge/version-v2.8-FF2442?style=flat-square" />
  <img alt="Architecture" src="https://img.shields.io/badge/architecture-Single--Repo%20Dual--Build%20%C2%B7%20Decoupled-FFB84D?style=flat-square" />
  <img alt="Offline H5" src="https://img.shields.io/badge/runtime-Offline%20H5%20%2F%20Xiaohongshu%20MiniTool-16B89A?style=flat-square" />
  <a href="https://github.com/mrvx666/china-102-cities-pixel-art">
    <img alt="Assets" src="https://img.shields.io/badge/assets-china--102--cities--pixel--art-1F2329?style=flat-square" />
  </a>
  <img alt="License" src="https://img.shields.io/badge/license-MIT-475467?style=flat-square" />
</p>

---

## ✨ Overview

**Spiritual Hometown (*测测你的精神籍贯*)** is a lightweight, offline-first interactive H5 quiz built specifically for **Xiaohongshu MiniTools (小红书小工具)**.

Instead of asking for zodiac signs or ID numbers, it uses 6–14 playful everyday lifestyle questions (food habits, dialect quirks, weather tolerance, social energy, street-life vibes, and holiday rituals) to compute your **34-province Chinese "Spiritual DNA" breakdown** in real time. After a tactile scratch-card reveal, it matches you with a tailored **destined hidden city** across **34 provincial-level regions & 102 Chinese cities**, complete with custom 16-bit pixel postcards, realistic boarding passes, retro train tickets, 3-day micro-itineraries, and instant 3:4 share-card export + one-tap Xiaohongshu note publishing.

---

## 🧩 Architecture: Unified Codebase + Build-Time Asset Decoupling

Xiaohongshu MiniTools run inside a **strictly offline H5 WebView container** whose CSP blocks all external `http(s)://` images, scripts, and CDNs at runtime. To keep this repository clean while staying 100% compliant with offline container rules, v2.8 adopts **build-time asset decoupling**:

- **Pure App Source Only (`src/`)**: Zero `.webp` images or multi-megabyte pixel data blobs are committed to this repository.
- **External Asset Library**: All 102-city artwork and the 16-bit RLE canvas player live independently in [**`mrvx666/china-102-cities-pixel-art`**](https://github.com/mrvx666/china-102-cities-pixel-art), pinned via [`assets.lock.json`](./assets.lock.json).
- **Zero-Dependency Node Build Pipeline (Node ≥ 18, no `npm install` or `git` CLI required)**:
  - [`scripts/sync-assets.mjs`](./scripts/sync-assets.mjs) fetches and caches the pinned GitHub tarball into `.cache/assets/`, parses UTF-8 PAX headers cleanly, and validates all 102 city assets (also supports `--local-dir` for offline sync).
  - [`scripts/build.mjs`](./scripts/build.mjs) compiles the single unified `src/` codebase into **two ready-to-upload Xiaohongshu offline `.zip` artifacts**:
    - **HD WebP Edition**: Automatically maps `webp/c001_City_Landmark.webp` → clean ASCII `images/c001.webp`.
    - **16-bit Code-Art Edition**: Bundles unmodified upstream `code16bit/player.js` + `code16bit/data.all.js`, lazily loaded by `src/app.js` through the native `China102Pixel.createPlayer()` API.

```text
mrvx666/china-102-cities-pixel-art (GitHub Tarball)
                 │  node scripts/sync-assets.mjs
                 ▼
          .cache/assets/  (local cache · gitignored)
                 │
   src/ (unified)┼──► npm run build:hd    ──► dist/hd/        ──► releases/*_hd_v2.8.zip
                 └──► npm run build:pixel ──► dist/code16bit/ ──► releases/*_code16bit_v2.8.zip
```

---

## 🎯 Key Features (v2.8)

- **147-Question Adaptive Bayesian Quiz**: Covers all 34 Chinese provincial-level regions with neighbor-disambiguation (`pairTargets`), early stopping convergence, live detective roasts, and a hidden "Mysterious Earth Citizen" Easter-egg ending.
- **Scratch-Card Reveal & 100% Spiritual DNA Report**: Tactile canvas scratch-off reveals your primary province, top-3 blended heritage formula, full percentage breakdown, persona title, rarity badge, and clue tags.
- **Dual-Mode Destined City Matching ("Contrast Escape" ⇄ "Soul Hometown")**: Recommends cross-region contrast destinations using a 7-region geographic contrast matrix, with swipeable city cycling and instant toggle to same-vibe hometown matches.
- **Collectible 3-in-1 Travel Tickets & 3-Day Micro-Itinerary**: Switch seamlessly between a **16-bit Pixel Postcard**, **Boarding Pass**, and **Retro Train Ticket** for all 102 cities, complete with landmarks, best travel seasons, IATA airport codes, train stations, 2 local specialties with price estimates, and 3-day routes.
- **Zero-Lag 3:4 Share Cards & Xiaohongshu Note Publishing**:
  - Idle background Canvas pre-rendering (`sharePrepCache` LRU + fast JPEG encoding) minimizes click latency.
  - Unified preview modal supports **Post Note (`postNote`)**, **Save to Album (`saveImageToPhotosAlbum`)**, and **One-Tap Select Title / Copy** with viral ≤ 20-char Xiaohongshu title templates.
- **100% Offline MiniTool Compliance**: Zero external network calls, no inline `<script>`, no `type="module"`, no restricted clipboard/geolocation/Worker APIs, full `viewport-fit=cover` safe-area support, and Chrome / WebView 61+ compatibility.

---

## ⚖️ Dual-Build Edition Comparison

Both editions are built from the exact same `src/` source files:

| Aspect | HD WebP Edition (`npm run build:hd`) | 16-bit Code-Art Edition (`npm run build:pixel`) |
| :--- | :--- | :--- |
| Visual Format | 102 bespoke `480×270` HD WebP landmark pixel illustrations | Pure-code `China102Pixel` engine (`192×108`, 48-color indexed palette + lossless RLE + 9 ambient animations) |
| Core App Code | `index.html` + `style.css` + `questions_147.js` + `app.js` (~455 KB) | Identical (~455 KB) |
| Synced Visual Assets | `webp/` → `images/c001.webp ~ c102.webp` (~2.28 MiB) | `code16bit/player.js` (13.4 KiB) + `data.all.js` (1.89 MiB, lazy-loaded) |
| Release `.zip` Size | **2.42 MiB** (106 files) | **1.26 MiB** (6 files, 0 audit warnings) |
| Performance Strategy | Silent Top-2 candidate preloading from Q3; swipe-window preloading | Offscreen LRU canvas cache; respects `prefers-reduced-motion` and pauses when backgrounded |

---

## 📂 Repository Structure

```text
spiritual-hometown/
├── src/                        # Single unified application source (shared by both editions)
│   ├── index.html              # Offline HTML entry template
│   ├── style.css               # Complete stylesheet (mobile safe areas & adaptive typography)
│   ├── questions_147.js        # 34-province × 147-question adaptive dataset
│   └── app.js                  # Quiz engine, scratch card, 102-city data, tickets & share export
├── scripts/
│   ├── sync-assets.mjs         # Zero-dep Node asset syncer (GitHub tarball or local folder)
│   ├── build.mjs               # Zero-dep dual-edition builder + POSIX ZIP packager
│   └── dev-server.mjs          # Zero-dep local static preview server
├── docs/
│   └── media/                  # Store & README visual assets (icon.png, cover_xhs_3x4.png, cover_github_16x9.jpg)
├── assets.lock.json            # Pinned external asset repo reference (mrvx666/china-102-cities-pixel-art)
├── package.json                # Script entrypoints (zero third-party dependencies)
├── CHANGELOG.md                # Full v2.0–v2.8 release history & roadmap (Chinese)
├── README.md                   # English README (default)
├── README.zh-CN.md             # Simplified Chinese README
└── LICENSE                     # MIT License

# Generated during build (gitignored, never committed):
├── .cache/assets/              # Cached files synced from china-102-cities-pixel-art
├── dist/
│   ├── hd/                     # Assembled HD WebP offline bundle
│   └── code16bit/              # Assembled 16-bit code-art offline bundle
└── releases/                   # Ready-to-upload Xiaohongshu MiniTool .zip archives
```

---

## 🚀 Quick Start (Sync / Build / Preview)

Requirement: **Node.js ≥ 18** (zero external dependencies — **no `npm install` and no `git` CLI required**).

### 1. Sync Assets & Build Both Xiaohongshu `.zip` Packages

```bash
# Build both HD WebP and 16-bit Code-Art editions + generate releases/*.zip
npm run build

# Or build a single edition
npm run build:hd       # -> dist/hd/ + releases/spiritual_hometown_102unique_hd_v2.8.zip
npm run build:pixel    # -> dist/code16bit/ + releases/spiritual_hometown_102cities_code16bit_v2.8.zip
```

### 2. Asset Sync Options

```bash
# Sync & verify pinned commit from assets.lock.json (skips download when cache matches)
npm run sync

# Force-pull latest main branch from china-102-cities-pixel-art
npm run sync:latest

# Pin a specific branch / tag / commit, or sync offline from a local clone
node scripts/sync-assets.mjs --ref=v1.0.0 --force
node scripts/sync-assets.mjs --local-dir=../china-102-cities-pixel-art
```

### 3. Local Preview

After running `npm run build` (or a single target build):

```bash
npm run dev:hd      # Open http://127.0.0.1:8765/ (HD WebP edition)
npm run dev:pixel   # Open http://127.0.0.1:8766/ (16-bit animated code-art edition)
```

> Tip: Use mobile emulation (e.g., `390×844`) in DevTools for the intended Xiaohongshu viewport experience.

---

## 📦 Xiaohongshu MiniTool Submission & Verification Checklist

The `.zip` archives created under `releases/` place `index.html` strictly at the archive root with POSIX `/` paths and exclude all documentation, scripts, and cache folders.

- **MiniTool Name**: `测测你的精神籍贯`
- **Tagline**: `测测你的灵魂到底属于哪座小城`
- **Store Visuals (`docs/media/`)**:
  - App Icon (1:1): [`docs/media/icon.png`](./docs/media/icon.png)
  - Xiaohongshu Vertical Cover (3:4): [`docs/media/cover_xhs_3x4.png`](./docs/media/cover_xhs_3x4.png)
  - Repository Banner (16:9): [`docs/media/cover_github_16x9.jpg`](./docs/media/cover_github_16x9.jpg)
- **Pre-Release Verification**: After uploading a `.zip` to the Xiaohongshu Creator Platform, verify the full user journey (quiz → scratch reveal → DNA report → city swipe → 3-in-1 tickets → save image & note publishing) sequentially on **Platform Simulator → Android Real Device → iOS Real Device**.

---

## 🗺️ Changelog & Roadmap (TODO)

See [`CHANGELOG.md`](./CHANGELOG.md) for the complete v2.0–v2.8 history.

### Planned Enhancements (TODO)

- [ ] **User Avatar & Nickname Integration (Pending Official Xiaohongshu MiniTool API)**
  - Currently, the public Xiaohongshu MiniTool JS API does not expose user avatar/nickname retrieval for general MiniTools, and the offline container disallows fetching remote avatar URLs.
  - Once an official compliant API is available, avatar & nickname attribution will be added to the exported 3:4 DNA report cards and travel tickets with graceful fallback when unauthorized.

---

## 📄 License & Attribution

- Application source code and build scripts in this repository are licensed under the [**MIT License**](./LICENSE).
- All 102-city pixel landmark artwork and the 16-bit canvas player are sourced from [**`mrvx666/china-102-cities-pixel-art`**](https://github.com/mrvx666/china-102-cities-pixel-art) (licensed under `MIT` for player code and `CC-BY-4.0` for pixel artwork).
