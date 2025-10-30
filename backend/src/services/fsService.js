
const path = require('path');
const fse = require('fs-extra');
const config = require('../config');

function toVirtual(fullPath) {
  const rel = path.relative(config.dataDir, fullPath);
  return '/' + rel.replace(/\\/g, '/');
}

function safeResolve(virtualPath) {
  if (!virtualPath) virtualPath = '/';
  let normalized = path.posix.normalize('/' + virtualPath).slice(1);
  const full = path.join(config.dataDir, normalized);
  const resolved = path.resolve(full);
  const baseResolved = path.resolve(config.dataDir);
  if (!resolved.startsWith(baseResolved)) {
    const err = new Error('Invalid path');
    err.status = 400;
    throw err;
  }
  return resolved;
}

async function list(virtualPath='/') {
  const full = safeResolve(virtualPath);
  const exists = await fse.pathExists(full);
  if (!exists) {
    const err = new Error('Path not found');
    err.status = 404;
    throw err;
  }
  const items = await fse.readdir(full);
  const result = [];
  for (const name of items) {
    const p = path.join(full, name);
    const stat = await fse.stat(p);
    result.push({
      isFolder: stat.isDirectory(),
      name,
      path: toVirtual(p),
      size: stat.isFile() ? stat.size : 0,
      mtime: stat.mtime
    });
  }
  return result;
}

async function fileContentStream(virtualPath) {
  const full = safeResolve(virtualPath);
  const stat = await fse.stat(full);
  if (!stat.isFile()) {
    const err = new Error('Not a file');
    err.status = 400;
    throw err;
  }
  return { fullPath: full, stat };
}

async function pathExists(virtualPath) {
  const full = safeResolve(virtualPath);
  return await fse.pathExists(full);
}

async function stat(virtualPath) {
  const full = safeResolve(virtualPath);
  return await fse.stat(full);
}

module.exports = { safeResolve, list, fileContentStream, pathExists, stat, toVirtual };
