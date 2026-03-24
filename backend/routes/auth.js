const router = require("express").Router();
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { protect } = require("../middleware/auth");

const makeToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });

// POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !phone || !password)
      return res.status(400).json({ error: "All fields required" });

    if (await User.findOne({ email }))
      return res.status(400).json({ error: "Email already registered" });

    const user = await User.create({ name, email, phone, password });
    res.status(201).json({ token: makeToken(user._id), user: safeUser(user) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ error: "Wrong email or password" });
    res.json({ token: makeToken(user._id), user: safeUser(user) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/auth/me
router.get("/me", protect, (req, res) => {
  res.json({ user: safeUser(req.user) });
});

// PATCH /api/auth/me — update profile / guardians
router.patch("/me", protect, async (req, res) => {
  try {
    const allowed = ["name", "phone", "guardians"];
    allowed.forEach((k) => { if (req.body[k] !== undefined) req.user[k] = req.body[k]; });
    await req.user.save();
    res.json({ user: safeUser(req.user) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

function safeUser(u) {
  const { _id, name, email, phone, guardians, createdAt } = u;
  return { _id, name, email, phone, guardians, createdAt };
}

module.exports = router;
