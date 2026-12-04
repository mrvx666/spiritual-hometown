#!/usr/bin/env node
/**
 * Zero-dependency dual-edition builder & Xiaohongshu MiniTool ZIP packager.
 *
 * Targets:
 *   - hd        -> dist/hd/         + releases/spiritual_hometown_102unique_hd_<ver>.zip
 *   - code16bit -> dist/code16bit/  + releases/spiritual_hometown_102cities_code16bit_<ver>.zip
 *   - all       -> builds both targets from the single unified src/ codebase
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { ROOT_DIR, CACHE_DIR, readLock, syncAssets } from './sync-assets.mjs';

const __filename = fileURLToPath(import.meta.url);
const SRC_DIR = path.join(ROOT_DIR, 'src');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const RELEASES_DIR = path.join(ROOT_DIR, 'releases');

const CORE_FILES = ['style.css', 'questions_147.js', 'app.js'];

// Standard IEEE 802.3 CRC-32 table for ZIP archive creation
const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC32_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function dosTimeDate(date = new Date()) {
  const year = Math.max(1980, date.getFullYear());
  const dosTime =
    ((date.getHours() & 0x1f) << 11) |
    ((date.getMinutes() & 0x3f) << 5) |
    ((date.getSeconds() >> 1) & 0x1f);
  const dosDate =
    (((year - 1980) & 0x7f) << 9) |
    (((date.getMonth() + 1) & 0x0f) << 5) |
    (date.getDate() & 0x1f);
  return { dosTime, dosDate };
}

function collectFilesRecursively(baseDir, relPrefix = '') {
  const items = [];
  const entries = fs.readdirSync(baseDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  for (const ent of entries) {
    if (ent.name === '.DS_Store' || ent.name === 'Thumbs.db') continue;
    const fullPath = path.join(baseDir, ent.name);
    const relPath = relPrefix ? `${relPrefix}/${ent.name}` : ent.name;
    if (ent.isDirectory()) {
      items.push(...collectFilesRecursively(fullPath, relPath));
    } else if (ent.isFile()) {
      items.push({ fullPath, relPath });
    }
  }
  return items;
}

/**
 * Create a standard ZIP archive with strictly POSIX '/' paths and index.html at root.
 */
function createZipFromDir(dirPath, outZipPath) {
  const files = collectFilesRecursively(dirPath);
  const localChunks = [];
  const centralChunks = [];
  let offset = 0;

  for (const file of files) {
    const rawData = fs.readFileSync(file.fullPath);
    const nameBuf = Buffer.from(file.relPath, 'utf8');
    const checksum = crc32(rawData);
    const stat = fs.statSync(file.fullPath);
    const { dosTime, dosDate } = dosTimeDate(stat.mtime);

    const ext = path.extname(file.relPath).toLowerCase();
    const alreadyCompressed = ext === '.webp' || ext === '.png' || ext === '.jpg' || ext === '.jpeg' || ext === '.woff2';
    let method = 0;
    let compData = rawData;

    if (!alreadyCompressed && rawData.length > 0) {
      const deflated = zlib.deflateRawSync(rawData, { level: 9 });
      if (deflated.length < rawData.length) {
        method = 8;
        compData = deflated;
      }
    }

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0); // local file header signature
    localHeader.writeUInt16LE(20, 4);         // version needed to extract (2.0)
    localHeader.writeUInt16LE(0x0800, 6);     // UTF-8 filename flag
    localHeader.writeUInt16LE(method, 8);     // compression method
    localHeader.writeUInt16LE(dosTime, 10);
    localHeader.writeUInt16LE(dosDate, 12);
    localHeader.writeUInt32LE(checksum, 14);
    localHeader.writeUInt32LE(compData.length, 18);
    localHeader.writeUInt32LE(rawData.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localChunks.push(localHeader, nameBuf, compData);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0); // central dir signature
    centralHeader.writeUInt16LE(20, 4);         // version made by
    centralHeader.writeUInt16LE(20, 6);         // version needed
    centralHeader.writeUInt16LE(0x0800, 8);     // UTF-8 flag
    centralHeader.writeUInt16LE(method, 10);
    centralHeader.writeUInt16LE(dosTime, 12);
    centralHeader.writeUInt16LE(dosDate, 14);
    centralHeader.writeUInt32LE(checksum, 16);
    centralHeader.writeUInt32LE(compData.length, 20);
    centralHeader.writeUInt32LE(rawData.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    centralChunks.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + compData.length;
  }

  const centralDirBuf = Buffer.concat(centralChunks);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(centralDirBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  fs.mkdirSync(path.dirname(outZipPath), { recursive: true });
  const zipBuf = Buffer.concat([...localChunks, centralDirBuf, eocd]);
  fs.writeFileSync(outZipPath, zipBuf);
  return { fileCount: files.length, bytes: zipBuf.length };
}

function buildPixelHtml(baseHtml) {
  const replacements = [
    {
      name: 'pc-pixel-img',
      from: '<img id="pc-pixel-img" alt="16-bit城市地标像素画" />',
      to: '<canvas id="pc-pixel-canvas" data-pixel-player="assets/pixel/player.js" data-pixel-data="assets/pixel/data.all.js" width="192" height="108" style="width:100%;height:100%;display:block;image-rendering:pixelated;"></canvas>',
    },
    {
      name: 'bp-scenery-img',
      from: '<img id="bp-scenery-img" class="ticket-scenery-media" alt="目的地风景" />',
      to: '<canvas id="bp-scenery-canvas" class="ticket-scenery-media" width="192" height="108"></canvas>',
    },
    {
      name: 'tr-scenery-img',
      from: '<img id="tr-scenery-img" class="ticket-scenery-media" alt="目的地风景" />',
      to: '<canvas id="tr-scenery-canvas" class="ticket-scenery-media" width="192" height="108"></canvas>',
    },
  ];

  let html = baseHtml;
  for (const r of replacements) {
    if (!html.includes(r.from)) {
      throw new Error(`Expected media slot "${r.name}" not found in src/index.html`);
    }
    html = html.replace(r.from, r.to);
  }
  return html;
}

function copyCoreFiles(outDir) {
  for (const name of CORE_FILES) {
    fs.copyFileSync(path.join(SRC_DIR, name), path.join(outDir, name));
  }
}

function buildHd(lock, versionTag, shouldZip) {
  const outDir = path.join(DIST_DIR, 'hd');
  const imagesOutDir = path.join(outDir, 'images');
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(imagesOutDir, { recursive: true });

  fs.copyFileSync(path.join(SRC_DIR, 'index.html'), path.join(outDir, 'index.html'));
  copyCoreFiles(outDir);

  const webpSrcDir = path.join(CACHE_DIR, lock.paths.webpDir);
  const entries = fs.readdirSync(webpSrcDir);
  const mapped = new Set();

  for (const fileName of entries) {
    const match = fileName.match(/^(c\d{3})(?:_.*)?\.webp$/i);
    if (!match) continue;
    const cityId = match[1].toLowerCase();
    fs.copyFileSync(path.join(webpSrcDir, fileName), path.join(imagesOutDir, `${cityId}.webp`));
    mapped.add(cityId);
  }

  const expected = lock.expectedWebpCount || 102;
  if (mapped.size !== expected) {
    throw new Error(`Expected ${expected} WebP images, mapped ${mapped.size}`);
  }

  let zipInfo = null;
  if (shouldZip) {
    const zipPath = path.join(RELEASES_DIR, `spiritual_hometown_102unique_hd_${versionTag}.zip`);
    zipInfo = { path: zipPath, ...createZipFromDir(outDir, zipPath) };
  }

  console.log(
    `[build:hd] Built dist/hd (${mapped.size} WebP images)` +
      (zipInfo ? ` -> ${path.relative(ROOT_DIR, zipInfo.path)} (${zipInfo.fileCount} files, ${(zipInfo.bytes / 1024 / 1024).toFixed(2)} MiB)` : '')
  );
  return { outDir, zipInfo };
}

function buildCode16bit(lock, versionTag, shouldZip) {
  const outDir = path.join(DIST_DIR, 'code16bit');
  const pixelOutDir = path.join(outDir, 'assets', 'pixel');
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(pixelOutDir, { recursive: true });

  const baseHtml = fs.readFileSync(path.join(SRC_DIR, 'index.html'), 'utf8');
  fs.writeFileSync(path.join(outDir, 'index.html'), buildPixelHtml(baseHtml), 'utf8');
  copyCoreFiles(outDir);

  fs.copyFileSync(path.join(CACHE_DIR, lock.paths.pixelPlayer), path.join(pixelOutDir, 'player.js'));
  fs.copyFileSync(path.join(CACHE_DIR, lock.paths.pixelData), path.join(pixelOutDir, 'data.all.js'));

  let zipInfo = null;
  if (shouldZip) {
    const zipPath = path.join(RELEASES_DIR, `spiritual_hometown_102cities_code16bit_${versionTag}.zip`);
    zipInfo = { path: zipPath, ...createZipFromDir(outDir, zipPath) };
  }

  console.log(
    `[build:code16bit] Built dist/code16bit (China102Pixel player + 102-city RLE data)` +
      (zipInfo ? ` -> ${path.relative(ROOT_DIR, zipInfo.path)} (${zipInfo.fileCount} files, ${(zipInfo.bytes / 1024 / 1024).toFixed(2)} MiB)` : '')
  );
  return { outDir, zipInfo };
}

function getDefaultVersionTag() {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'));
  const parts = String(pkg.version || '2.8.0').split('.');
  return `v${parts[0]}.${parts[1] || '0'}`;
}

function parseCliArgs(argv) {
  const opts = {
    target: 'all',
    sync: false,
    latest: false,
    ref: null,
    localDir: null,
    zip: true,
    version: getDefaultVersionTag(),
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--target=')) opts.target = a.slice(9);
    else if (a === '--target' && argv[i + 1]) opts.target = argv[++i];
    else if (a === '--sync') opts.sync = true;
    else if (a === '--latest') opts.latest = true;
    else if (a === '--no-zip') opts.zip = false;
    else if (a.startsWith('--version=')) opts.version = a.slice(10);
    else if (a.startsWith('--ref=')) opts.ref = a.slice(6);
    else if (a.startsWith('--local-dir=')) opts.localDir = a.slice(12);
  }
  return opts;
}

async function main() {
  const opts = parseCliArgs(process.argv.slice(2));
  const lock = readLock();

  await syncAssets({
    force: opts.sync,
    latest: opts.latest,
    ref: opts.ref,
    localDir: opts.localDir,
  });

  const validTargets = new Set(['hd', 'code16bit', 'all']);
  if (!validTargets.has(opts.target)) {
    throw new Error(`Unknown target "${opts.target}". Expected one of: hd, code16bit, all`);
  }

  if (opts.target === 'hd' || opts.target === 'all') {
    buildHd(lock, opts.version, opts.zip);
  }
  if (opts.target === 'code16bit' || opts.target === 'all') {
    buildCode16bit(lock, opts.version, opts.zip);
  }
}

main().catch((err) => {
  console.error(`[build] ERROR: ${err.message}`);
  process.exit(1);
});
