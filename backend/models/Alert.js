const mongoose = require("mongoose");

const alertSchema = new mongoose.Schema({
  user:          { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  isAnon:        { type: Boolean, default: true },
  lat:           { type: Number, required: true },
  lng:           { type: Number, required: true },
  address:       { type: String, default: "" },
  status:        { type: String, enum: ["active", "resolved", "cancelled"], default: "active" },
  recordingUrl:  { type: String, default: "" },     // Cloudinary URL
  recordingType: { type: String, default: "none" }, // audio / video / none
  locationLog:   [{ lat: Number, lng: Number, ts: { type: Date, default: Date.now } }],
  notified:      [{ name: String, phone: String }],
  triggeredAt:   { type: Date, default: Date.now },
  resolvedAt:    { type: Date },
});

module.exports = mongoose.model("Alert", alertSchema);
