
const express = require('express');
const router = express.Router();
const fs = require('fs');
const fse = require('fs-extra');
const path = require('path');
const archiver = require('archiver');
const mime = require('mime-types');
const fsService = require('../services/fsService');

router.get('/list', async (req, res, next) => {
  try {
    const vpath = req.query.path || '/';
    const items = await fsService.list(vpath);
    res.json(items);
  } catch (err) { next(err); }
});

router.get('/file', async (req, res, next) => {
  try {
    const vpath = req.query.path;
    if (!vpath) return res.status(400).json({ error: 'path query required' });
    const { fullPath, stat } = await fsService.fileContentStream(vpath);
    const type = mime.lookup(fullPath) || 'text/plain';
    res.setHeader('Content-Type', type);
    const stream = fs.createReadStream(fullPath);
    stream.on('error', next);
    stream.pipe(res);
  } catch (err) { next(err); }
});

router.get('/download', async (req, res, next) => {
  try {
    const vpath = req.query.path;
    if (!vpath) return res.status(400).json({ error: 'path query required' });
    const full = fsService.safeResolve(vpath);
    const stat = await fse.stat(full);
    if (stat.isFile()) {
      const filename = path.basename(full);
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Type', mime.lookup(full) || 'application/octet-stream');
      const rs = fs.createReadStream(full);
      rs.on('error', next);
      rs.pipe(res);
      return;
    } else if (stat.isDirectory()) {
      const baseName = path.basename(full);
      res.setHeader('Content-Disposition', `attachment; filename="${baseName}.zip"`);
      res.setHeader('Content-Type', 'application/zip');
      const archive = archiver('zip', { zlib: { level: 9 }});
      archive.on('error', err => next(err));
      archive.pipe(res);
      archive.directory(full, false);
      await archive.finalize();
      return;
    } else {
      return res.status(400).json({ error: 'Unsupported path type' });
    }
  } catch (err) { next(err); }
});

router.get('/metadata', async (req, res, next) => {
  try {
    const vpath = req.query.path || '/';
    const stat = await fsService.stat(vpath);
    res.json({
      isFolder: stat.isDirectory(),
      size: stat.size,
      mtime: stat.mtime
    });
  } catch (err) { next(err); }
});

module.exports = router;
