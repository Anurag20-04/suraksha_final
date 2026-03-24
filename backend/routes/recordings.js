const router      = require("express").Router();
const multer      = require("multer");
const cloudinary  = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const Recording   = require("../models/Recording");
const { protect, optionalAuth } = require("../middleware/auth");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (_req, file) => ({
    folder:        file.mimetype.startsWith("video") ? "suraksha/video" : "suraksha/audio",
    resource_type: file.mimetype.startsWith("video") ? "video" : "auto",
    tags:          ["suraksha", "emergency"],
  }),
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok = file.mimetype.startsWith("audio") || file.mimetype.startsWith("video");
    cb(ok ? null : new Error("Only audio/video files allowed"), ok);
  },
});

// POST /api/recordings/upload
// Works with OR without login (optionalAuth).
// If logged in, recording is linked to the user account.
router.post("/upload", optionalAuth, upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file received" });

    const rec = await Recording.create({
      user:        req.user?._id || null,   // null for anonymous SOS
      alert:       req.body.alertId || null,
      url:         req.file.path,           // Cloudinary secure_url
      publicId:    req.file.filename,
      type:        req.body.type || "audio",
      sizeBytes:   req.file.size || 0,
      durationSec: Number(req.body.durationSec) || 0,
    });

    // Link back to alert document
    if (req.body.alertId) {
      await require("../models/Alert").findByIdAndUpdate(req.body.alertId, {
        recordingUrl:  rec.url,
        recordingType: rec.type,
      });
    }

    res.status(201).json({ recording: rec });
  } catch (e) {
    console.error("Upload error:", e.message);
    res.status(500).json({ error: e.message });
  }
});

// GET /api/recordings/mine  (requires login)
router.get("/mine", protect, async (req, res) => {
  try {
    const recs = await Recording.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate("alert", "triggeredAt status lat lng");
    res.json({ recordings: recs });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
