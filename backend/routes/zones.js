const router = require("express").Router();
const Zone   = require("../models/Zone");

// GET /api/zones
router.get("/", async (_req, res) => {
  try {
    await Zone.seed();
    const zones = await Zone.find().sort({ score: 1 });
    res.json({ zones });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// PATCH /api/zones/:id/report — increment community reports
router.patch("/:id/report", async (req, res) => {
  try {
    const zone = await Zone.findByIdAndUpdate(
      req.params.id,
      { $inc: { reports: 1 }, updatedAt: new Date() },
      { new: true }
    );
    if (!zone) return res.status(404).json({ error: "Zone not found" });
    res.json({ zone });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
