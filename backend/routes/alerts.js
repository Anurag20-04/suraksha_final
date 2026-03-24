const router = require("express").Router();
const Alert = require("../models/Alert");
const { optionalAuth, protect } = require("../middleware/auth");

// POST /api/alerts — trigger emergency (no login needed)
router.post("/", optionalAuth, async (req, res) => {
  try {
    const { lat, lng, address } = req.body;
    if (!lat || !lng) return res.status(400).json({ error: "Location required" });

    const notified = [
      { name: "Police", phone: "100" },
      { name: "Ambulance", phone: "102" },
      { name: "Women Helpline", phone: "1091" },
    ];

    // Add user guardians if logged in
    if (req.user?.guardians?.length) {
      req.user.guardians.forEach((g) => notified.push({ name: g.name, phone: g.phone }));
    }

    const alert = await Alert.create({
      user: req.user?._id || null,
      isAnon: !req.user,
      lat,
      lng,
      address: address || "",
      notified,
      locationLog: [{ lat, lng }],
    });

    // Broadcast via socket so any watching device sees it
    req.io?.emit("new-alert", { alertId: alert._id, lat, lng });

    res.status(201).json({ alert, notified });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// PATCH /api/alerts/:id/location — live location ping
router.patch("/:id/location", async (req, res) => {
  try {
    const { lat, lng } = req.body;
    const alert = await Alert.findByIdAndUpdate(
      req.params.id,
      { lat, lng, $push: { locationLog: { lat, lng } } },
      { new: true }
    );
    if (!alert) return res.status(404).json({ error: "Alert not found" });
    req.io?.to(req.params.id).emit("location-update", { lat, lng, ts: Date.now() });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// PATCH /api/alerts/:id/resolve
router.patch("/:id/resolve", async (req, res) => {
  try {
    const alert = await Alert.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status || "resolved", resolvedAt: new Date() },
      { new: true }
    );
    res.json({ alert });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// PATCH /api/alerts/:id/recording — attach recording URL after upload
router.patch("/:id/recording", async (req, res) => {
  try {
    const { recordingUrl, recordingType } = req.body;
    const alert = await Alert.findByIdAndUpdate(
      req.params.id,
      { recordingUrl, recordingType },
      { new: true }
    );
    res.json({ alert });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/alerts/mine — user's own alerts
router.get("/mine", protect, async (req, res) => {
  try {
    const alerts = await Alert.find({ user: req.user._id }).sort({ triggeredAt: -1 }).limit(30);
    res.json({ alerts });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
