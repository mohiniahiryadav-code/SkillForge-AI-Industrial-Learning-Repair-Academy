const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadsRoot = path.join(__dirname, '..', '..', 'uploads');
const videosDir = path.join(uploadsRoot, 'videos');
const snapshotsDir = path.join(uploadsRoot, 'snapshots');
const thumbnailsDir = path.join(uploadsRoot, 'thumbnails');

[uploadsRoot, videosDir, snapshotsDir, thumbnailsDir].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

const storage = multer.diskStorage({
  destination(req, file, cb) {
    if (file.fieldname === 'snapshot' || file.mimetype.startsWith('image/')) {
      cb(null, file.fieldname === 'thumbnail' ? thumbnailsDir : snapshotsDir);
    } else {
      cb(null, videosDir);
    }
  },
  filename(req, file, cb) {
    const ext = path.extname(file.originalname) || '.webm';
    const safeName = file.fieldname + '-' + Date.now() + '-' + Math.round(Math.random() * 1e6) + ext;
    cb(null, safeName);
  },
});

const allowedMimePrefixes = ['video/', 'image/'];
const allowedExactMimes = ['application/octet-stream']; // some browsers send octet-stream for webm blobs

function fileFilter(req, file, cb) {
  const isAllowed =
    allowedMimePrefixes.some((prefix) => file.mimetype.startsWith(prefix)) ||
    allowedExactMimes.includes(file.mimetype);
  if (!isAllowed) {
    return cb(new Error(`Unsupported file type: ${file.mimetype}. Only video and image files are allowed.`));
  }
  cb(null, true);
}

const maxMb = Number(process.env.MAX_UPLOAD_MB) || 100;

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: maxMb * 1024 * 1024,
  },
});

module.exports = { upload, uploadsRoot, videosDir, snapshotsDir, thumbnailsDir };
