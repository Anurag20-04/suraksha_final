const mongoose = require("mongoose");

const recordingSchema = new mongoose.Schema({
  user:       { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  alert:      { type: mongoose.Schema.Types.ObjectId, ref: "Alert" },
  url:        { type: String, required: true },        // Cloudinary URL
  publicId:   { type: String },                        // Cloudinary public_id
  type:       { type: String, enum: ["audio", "video"], default: "audio" },
  sizeBytes:  { type: Number, default: 0 },
  durationSec:{ type: Number, default: 0 },
  createdAt:  { type: Date, default: Date.now },
});

module.exports = mongoose.model("Recording", recordingSchema);
