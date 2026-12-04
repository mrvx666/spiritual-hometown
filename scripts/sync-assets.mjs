#!/usr/bin/env node
/**
 * Zero-dependency asset sync script for《测测你的精神籍贯》.
 * Downloads & caches assets from mrvx666/china-102-cities-pixel-art via GitHub tarball
 * (no `git` CLI required, works identically on Windows / macOS / Linux with Node >= 18).
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const ROOT_DIR = path.resolve(__dirname, '..');
export const LOCK_FILE = path.join(ROOT_DIR, 'assets.lock.json');
export const CACHE_DIR = path.join(ROOT_DIR, '.cache', 'assets');
const META_FILE = path.join(CACHE_DIR, '.sync-meta.json');

export function readLock() {
  return JSON.parse(fs.readFileSync(LOCK_FILE, 'utf8'));
}

function readNullTerminated(buf, start, length) {
  let end = start;
  const max = start + length;
  while (end < max && buf[end] !== 0) end++;
  return buf.subarray(start, end).toString('utf8');
}

function parseOctal(buf, start, length) {
  const raw = readNullTerminated(buf, start, length).trim();
  if (!raw) return 0;
  return parseInt(raw, 8) || 0;
}

/**
 * Parse POSIX PAX extended header records strictly by UTF-8 byte length.
 */
function parsePaxRecords(paxBuf) {
  const out = {};
  let offset = 0;
  while (offset < paxBuf.length) {
    const spaceIdx = paxBuf.indexOf(0x20, offset);
    if (spaceIdx === -1) break;
    const recLen = parseInt(paxBuf.subarray(offset, spaceIdx).toString('ascii'), 10);
    if (!Number.isFinite(recLen) || recLen <= 0) break;
    const recEnd = Math.min(paxBuf.length, offset + recLen);
    // Strip trailing LF (0x0a)
    const contentEnd = recEnd > spaceIdx + 1 && paxBuf[recEnd - 1] === 0x0a ? recEnd - 1 : recEnd;
    const kvBuf = paxBuf.subarray(spaceIdx + 1, contentEnd);
    const eqIdx = kvBuf.indexOf(0x3d);
    if (eqIdx !== -1) {
      const key = kvBuf.subarray(0, eqIdx).toString('utf8');
      const val = kvBuf.subarray(eqIdx + 1).toString('utf8');
      out[key] = val;
    }
    offset += recLen;
  }
  return out;
}

/**
 * Minimal, pure-Node POSIX/PAX/GNU tar extractor supporting UTF-8 filenames.
 */
function extractTarEntries(tarBuf) {
  const entries = [];
  let offset = 0;
  let nextPax = null;
  let nextLongName = null;

  while (offset + 512 <= tarBuf.length) {
    const header = tarBuf.subarray(offset, offset + 512);
    // Two consecutive zero blocks mark end-of-archive
    let allZero = true;
    for (let i = 0; i < 512; i++) {
      if (header[i] !== 0) {
        allZero = false;
        break;
      }
    }
    if (allZero) break;

    const nameField = readNullTerminated(header, 0, 100);
    const prefixField = readNullTerminated(header, 345, 155);
    const size = parseOctal(header, 124, 12);
    const typeFlag = String.fromCharCode(header[156] || 0x30);

    offset += 512;
    const dataBuf = tarBuf.subarray(offset, offset + size);
    const padded = Math.ceil(size / 512) * 512;
    offset += padded;

    if (typeFlag === 'x') {
      nextPax = parsePaxRecords(dataBuf);
      continue;
    }
    if (typeFlag === 'g') {
      continue;
    }
    if (typeFlag === 'L') {
      nextLongName = readNullTerminated(dataBuf, 0, dataBuf.length);
      continue;
    }

    let fullPath = nextPax?.path || nextLongName || (prefixField ? `${prefixField}/${nameField}` : nameField);
    nextPax = null;
    nextLongName = null;

    if (typeFlag === '0' || typeFlag === '\0') {
      fullPath = fullPath.replace(/\\/g, '/').replace(/^\.\//, '');
      entries.push({ path: fullPath, data: dataBuf });
    }
  }
  return entries;
}

function shouldKeepAssetPath(relPath, lock) {
  const webpPrefix = `${lock.paths.webpDir}/`;
  if (relPath.startsWith(webpPrefix) && relPath.toLowerCase().endsWith('.webp')) return true;
  if (relPath === lock.paths.pixelPlayer) return true;
  if (relPath === lock.paths.pixelData) return true;
  if (relPath === lock.paths.citiesJson) return true;
  if (relPath === 'package.json' || relPath === 'LICENSE') return true;
  return false;
}

export function verifyCachedAssets(lock = readLock()) {
  const webpDir = path.join(CACHE_DIR, lock.paths.webpDir);
  const playerFile = path.join(CACHE_DIR, lock.paths.pixelPlayer);
  const dataFile = path.join(CACHE_DIR, lock.paths.pixelData);

  if (!fs.existsSync(webpDir) || !fs.existsSync(playerFile) || !fs.existsSync(dataFile)) {
    return { ok: false, reason: 'missing required asset directories/files' };
  }

  const webpFiles = fs.readdirSync(webpDir).filter((f) => /^c\d{3}(?:_.*)?\.webp$/i.test(f));
  const idSet = new Set(webpFiles.map((f) => f.slice(0, 4).toLowerCase()));
  const missingIds = [];
  for (let i = 1; i <= (lock.expectedWebpCount || 102); i++) {
    const id = `c${String(i).padStart(3, '0')}`;
    if (!idSet.has(id)) missingIds.push(id);
  }
  if (missingIds.length > 0) {
    return { ok: false, reason: `missing webp ids: ${missingIds.slice(0, 5).join(', ')}` };
  }

  return {
    ok: true,
    webpCount: idSet.size,
    playerBytes: fs.statSync(playerFile).size,
    dataBytes: fs.statSync(dataFile).size,
  };
}

function copyLocalRepo(localDir, lock) {
  const resolved = path.resolve(localDir);
  if (!fs.existsSync(resolved)) {
    throw new Error(`Local asset directory does not exist: ${resolved}`);
  }
  fs.rmSync(CACHE_DIR, { recursive: true, force: true });
  fs.mkdirSync(CACHE_DIR, { recursive: true });

  const copyRel = (rel) => {
    const src = path.join(resolved, rel);
    const dst = path.join(CACHE_DIR, rel);
    if (!fs.existsSync(src)) return false;
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
    return true;
  };

  const webpSrcDir = path.join(resolved, lock.paths.webpDir);
  const webpDstDir = path.join(CACHE_DIR, lock.paths.webpDir);
  fs.mkdirSync(webpDstDir, { recursive: true });
  let count = 0;
  for (const name of fs.readdirSync(webpSrcDir)) {
    if (!name.toLowerCase().endsWith('.webp')) continue;
    fs.copyFileSync(path.join(webpSrcDir, name), path.join(webpDstDir, name));
    count++;
  }
  copyRel(lock.paths.pixelPlayer);
  copyRel(lock.paths.pixelData);
  copyRel(lock.paths.citiesJson);
  copyRel('package.json');
  copyRel('LICENSE');
  return count;
}

export async function syncAssets(options = {}) {
  const lock = readLock();
  const targetRef = options.ref || (options.latest ? lock.ref : (lock.commit || lock.ref));
  const force = Boolean(options.force);
  const localDir = options.localDir || null;
  const log = options.quiet ? () => {} : console.log;

  if (!force && !localDir && fs.existsSync(META_FILE)) {
    try {
      const meta = JSON.parse(fs.readFileSync(META_FILE, 'utf8'));
      if (meta.repo === lock.repo && meta.ref === targetRef) {
        const check = verifyCachedAssets(lock);
        if (check.ok) {
          log(`[sync] Using cached assets (${lock.repo}@${targetRef.slice(0, 12)}, ${check.webpCount} WebP + code16bit).`);
          return { cached: true, ...check, meta };
        }
      }
    } catch {
      // Cache metadata invalid; re-sync below
    }
  }

  let fileCount = 0;
  let sourceDesc = '';

  if (localDir) {
    sourceDesc = `local:${path.resolve(localDir)}`;
    log(`[sync] Copying assets from ${sourceDesc} ...`);
    fileCount = copyLocalRepo(localDir, lock);
  } else {
    const tarballUrl = `https://codeload.github.com/${lock.repo}/tar.gz/${targetRef}`;
    sourceDesc = tarballUrl;
    log(`[sync] Downloading ${tarballUrl} ...`);

    const resp = await fetch(tarballUrl, {
      headers: { 'User-Agent': 'spiritual-hometown-asset-sync/1.0' },
      redirect: 'follow',
    });
    if (!resp.ok) {
      throw new Error(`Failed to fetch tarball (${resp.status} ${resp.statusText}) from ${tarballUrl}`);
    }
    const gzBuf = Buffer.from(await resp.arrayBuffer());
    log(`[sync] Downloaded ${(gzBuf.length / 1024 / 1024).toFixed(2)} MiB, extracting needed assets ...`);

    const tarBuf = zlib.gunzipSync(gzBuf);
    const entries = extractTarEntries(tarBuf);

    fs.rmSync(CACHE_DIR, { recursive: true, force: true });
    fs.mkdirSync(CACHE_DIR, { recursive: true });

    for (const entry of entries) {
      const slashIdx = entry.path.indexOf('/');
      if (slashIdx === -1) continue;
      const relPath = entry.path.slice(slashIdx + 1);
      if (!relPath || relPath.includes('..') || !shouldKeepAssetPath(relPath, lock)) continue;

      const outPath = path.join(CACHE_DIR, relPath);
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, entry.data);
      fileCount++;
    }
  }

  const check = verifyCachedAssets(lock);
  if (!check.ok) {
    throw new Error(`Asset verification failed after sync: ${check.reason}`);
  }

  const meta = {
    repo: lock.repo,
    ref: targetRef,
    source: sourceDesc,
    syncedAt: new Date().toISOString(),
    extractedFiles: fileCount,
    webpCount: check.webpCount,
    playerBytes: check.playerBytes,
    dataBytes: check.dataBytes,
  };
  fs.writeFileSync(META_FILE, JSON.stringify(meta, null, 2) + '\n', 'utf8');

  log(
    `[sync] Ready: ${check.webpCount} WebP images + player.js (${(check.playerBytes / 1024).toFixed(1)} KiB) + data.all.js (${(check.dataBytes / 1024 / 1024).toFixed(2)} MiB).`
  );
  return { cached: false, ...check, meta };
}

function parseCliArgs(argv) {
  const opts = { force: false, latest: false, ref: null, localDir: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--force' || a === '-f') opts.force = true;
    else if (a === '--latest') opts.latest = true;
    else if (a.startsWith('--ref=')) opts.ref = a.slice(6);
    else if (a === '--ref' && argv[i + 1]) opts.ref = argv[++i];
    else if (a.startsWith('--local-dir=')) opts.localDir = a.slice(12);
    else if (a === '--local-dir' && argv[i + 1]) opts.localDir = argv[++i];
  }
  return opts;
}

if (path.resolve(process.argv[1] || '') === __filename) {
  syncAssets(parseCliArgs(process.argv.slice(2))).catch((err) => {
    console.error(`[sync] ERROR: ${err.message}`);
    process.exit(1);
  });
}
