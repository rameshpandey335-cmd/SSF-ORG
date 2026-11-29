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

/** multer storage for one upload folder; Cloudinary when configured, else disk. */
function uploadStorage(subdir) {
  const engine = CLOUD() ? cloudEngine(subdir) : null;
  if (engine) return engine;
  const dir = path.join(__dirname, '..', 'uploads', subdir);
  fs.mkdirSync(dir, { recursive: true });
  return multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, dir),
    filename: (_req, file, cb) => cb(null, `${Date.now()}-${Math.random().toString(36).slice(2, 10)}${path.extname(file.originalname).toLowerCase()}`),
  });
}

/** Public URL of a stored file, whatever the backend is. */
function fileUrl(file, subdir) {
  if (!file) return null;
  if (file.url) return file.url;
  return `/uploads/${subdir}/${file.filename}`;
}

function removeFile(file) {
  if (!file) return;
  if (file.url) {
    const api = cloudinary();
    if (api) api.uploader.destroy(file.publicId || file.filename).catch(() => {});
    return;
  }
  if (file.path) fs.unlink(file.path, () => {});
}

const usingCloud = () => CLOUD() && Boolean(cloudinary());

module.exports = { uploadStorage, fileUrl, removeFile, usingCloud };
