// Where an uploaded file physically lives.
//
// Render's free disk is ephemeral: every deploy or restart wipes it, so a PAN
// scan or a signed letter uploaded last month disappears. When the Cloudinary
// credentials are present the file goes to Cloudinary and the database keeps
// its https URL; without them the old disk behaviour is unchanged, so nothing
// breaks before the account exists.
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const MAX_DB_BYTES = 12 * 1024 * 1024;

const CLOUD = () => Boolean(
  process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET,
);

let sdk;
function cloudinary() {
  if (sdk !== undefined) return sdk;
  try {
    const { v2 } = require('cloudinary');
    v2.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
    sdk = v2;
  } catch (err) {
    console.warn('Cloudinary requested but the package is missing — falling back to disk:', err.message);
    sdk = null;
  }
  return sdk;
}

function cloudEngine(folder) {
  const api = cloudinary();
  if (!api) return null;
  return {
    _handleFile(_req, file, cb) {
      const stream = api.uploader.upload_stream(
        { folder: `ssf/${folder}`, resource_type: 'auto', use_filename: true, unique_filename: true },
        (err, out) => {
          if (err) return cb(err);
          cb(null, {
            path: out.secure_url,
            url: out.secure_url,
            filename: out.public_id,
            publicId: out.public_id,
            size: out.bytes,
          });
        },
      );
      file.stream.pipe(stream);
    },
    _removeFile(_req, file, cb) {
      api.uploader.destroy(file.publicId || file.filename, { resource_type: 'image' })
        .then(() => cb(null)).catch((e) => cb(e));
    },
  };
}

/** Files in the database: survives every deploy and travels with the backup. */
function dbEngine(subdir, opts) {
  const isPrivate = Boolean(opts && opts.private);
  return {
    _handleFile(_req, file, cb) {
      const chunks = [];
      let size = 0;
      let done = false;
      file.stream.on('data', (chunk) => {
        size += chunk.length;
        if (size > MAX_DB_BYTES) {
          done = true;
          file.stream.destroy();
          cb(new Error('File is too large to store. Maximum size is 12 MB.'));
          return;
        }
        chunks.push(chunk);
      });
      file.stream.on('error', (err) => { if (!done) { done = true; cb(err); } });
      file.stream.on('end', async () => {
        if (done) return;
        try {
          await ensureBlobTable();
          const { FileBlob } = require('../models/FileBlob');
          const key = `${subdir}-${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
          await FileBlob.create({
            key,
            folder: subdir,
            originalName: file.originalname,
            mimeType: file.mimetype,
            size,
            private: isPrivate,
            data: Buffer.concat(chunks),
          });
          cb(null, {
            url: `${isPrivate ? '/api/private-files/' : '/api/files/'}${key}`,
            filename: key,
            originalName: file.originalname,
            size,
          });
        } catch (err) { cb(err); }
      });
    },
    _removeFile(_req, file, cb) {
      removeFile(file);
      cb(null);
    },
  };
}

/** multer storage for one upload folder; Cloudinary, else database, else disk. */
function uploadStorage(subdir, opts) {
  const engine = CLOUD() ? cloudEngine(subdir) : null;
  if (engine) return engine;
  if (!(opts && opts.diskOnly)) return dbEngine(subdir, opts);
  const dir = path.join(__dirname, '..', 'uploads', subdir);
  fs.mkdirSync(dir, { recursive: true });
  return multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, dir),
    filename: (_req, file, cb) => cb(null, `${Date.now()}-${Math.random().toString(36).slice(2, 10)}${path.extname(file.originalname).toLowerCase()}`),
  });
}

/** Public URL of a stored file, whatever the backend is. */
let blobTableReady = null;

// A fresh database (or a test harness) may not have the table yet. Create it on
// first use instead of failing the upload.
function ensureBlobTable() {
  if (!blobTableReady) {
    const { FileBlob } = require('../models/FileBlob');
    blobTableReady = FileBlob.sync().catch((err) => {
      blobTableReady = null;
      throw err;
    });
  }
  return blobTableReady;
}

function fileUrl(file, subdir) {
  if (!file) return null;
  if (file.url) return file.url;
  if (file.filename && !path.isAbsolute(String(file.filename))) {
    const name = String(file.filename);
    if (/^(submissions|donors|correspondence|internships)-\d+-[0-9a-f]+$/.test(name)) return `/api/files/${name}`;
  }
  return `/uploads/${subdir}/${file.filename}`;
}

/** Key of a stored file, for lookups and deletions. */
function keyOf(url) {
  if (!url) return null;
  const m = String(url).match(/\/api\/(?:private-)?files\/([^/?#]+)/);
  return m ? decodeURIComponent(m[1]) : null;
}

async function getFile(key) {
  const { FileBlob } = require('../models/FileBlob');
  return FileBlob.findOne({ where: { key } });
}

async function deleteByUrl(url) {
  const key = keyOf(url);
  if (!key) return false;
  const { FileBlob } = require('../models/FileBlob');
  await FileBlob.destroy({ where: { key } });
  return true;
}

function removeFile(file) {
  if (!file) return;
  try {
    if (typeof file === 'string') { deleteByUrl(file).catch(() => {}); return; }
    if (file.url) {
      const api = cloudinary();
      // destroy() throws synchronously when the credentials are incomplete, so
      // it must be wrapped instead of relying on .catch() alone.
      if (api) Promise.resolve().then(() => api.uploader.destroy(file.publicId || file.filename)).catch(() => {});
      else deleteByUrl(file.url).catch(() => {});
      return;
    }
    if (file.path) fs.unlink(file.path, () => {});
  } catch (err) {
    console.warn('⚠️ Could not remove a stored file:', err.message);
  }
}

const usingCloud = () => CLOUD() && Boolean(cloudinary());

const usingDatabase = () => !usingCloud();

module.exports = { uploadStorage, fileUrl, removeFile, usingCloud, usingDatabase, getFile, deleteByUrl, keyOf };
