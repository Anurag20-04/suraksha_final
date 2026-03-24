// Incident reports — let women flag unsafe areas
const router  = require("express").Router();
const Zone    = require("../models/Zone");
const { optionalAuth } = require("../middleware/auth");

// In-memory store for demo (replace with a Report model for production)
let REPORTS = [];

// POST /api/reports — submit an incident report
router.post("/", optionalAuth, async (req, res) => {
  try {
    const { lat, lng, type, description } = req.body;
    if (!lat || !lng || !type) return res.status(400).json({ error: "lat, lng, type required" });

    const report = {
      id:          Date.now().toString(),
      lat:         parseFloat(lat),
      lng:         parseFloat(lng),
      type,        // harassment | theft | poor-lighting | suspicious-person | other
      description: description || "",
      reportedBy:  req.user?._id || "anonymous",
      createdAt:   new Date(),
    };
    REPORTS.push(report);

    // Keep last 200 reports
    if (REPORTS.length > 200) REPORTS = REPORTS.slice(-200);

    res.status(201).json({ report, message: "Report submitted. Thank you for keeping the community safe." });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/reports — fetch recent reports
router.get("/", (_req, res) => {
  res.json({ reports: REPORTS.slice(-50).reverse() });
});

module.exports = router;
