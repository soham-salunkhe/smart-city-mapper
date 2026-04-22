// ============================================================
// File Upload Middleware (Multer)
// ============================================================
// Handles multipart/form-data for image uploads.
// Files are stored in the `uploads/` directory.
// Limits: 5MB per file, max 5 files per request.
//
// Two instances:
//   upload       — images only, for issue creation
//   uploadProof  — image + video, for proof of resolution
// ============================================================

const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, "../../uploads");
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Shared disk storage — unique filenames to avoid collisions
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        const ext = path.extname(file.originalname);
        const prefix = file.fieldname === "proofVideo" ? "proof-video" : "issue";
        cb(null, `${prefix}-${uniqueSuffix}${ext}`);
    },
});

// ─── Issue image upload (images only) ────────────────────────
const imageFilter = (req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Only image files (JPEG, PNG, GIF, WebP) are allowed."), false);
    }
};

const upload = multer({
    storage,
    fileFilter: imageFilter,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
        files: 5,                   // Max 5 images per upload
    },
});

// ─── Proof upload (image + optional video) ───────────────────
const proofFilter = (req, file, cb) => {
    const allowedImages = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    const allowedVideos = ["video/mp4", "video/webm", "video/quicktime"];
    if (allowedImages.includes(file.mimetype) || allowedVideos.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Proof must be an image (JPEG/PNG/WebP) or video (MP4/WebM/MOV)."), false);
    }
};

const uploadProof = multer({
    storage,
    fileFilter: proofFilter,
    limits: {
        fileSize: 50 * 1024 * 1024, // 50MB (videos can be larger)
        files: 2,                    // 1 image + 1 video max
    },
});

module.exports = { upload, uploadProof };
