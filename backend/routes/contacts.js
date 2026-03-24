const router = require("express").Router();
const { protect } = require("../middleware/auth");

// All contact routes require login

// GET /api/contacts
router.get("/", protect, (req, res) => {
  res.json({ contacts: req.user.guardians });
});

// POST /api/contacts
router.post("/", protect, async (req, res) => {
  try {
    const { name, phone } = req.body;
    if (!name || !phone) return res.status(400).json({ error: "Name and phone required" });
    req.user.guardians.push({ name, phone });
    await req.user.save();
    res.status(201).json({ contacts: req.user.guardians });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// DELETE /api/contacts/:id
router.delete("/:id", protect, async (req, res) => {
  try {
    req.user.guardians = req.user.guardians.filter(
      (g) => g._id.toString() !== req.params.id
    );
    await req.user.save();
    res.json({ contacts: req.user.guardians });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
