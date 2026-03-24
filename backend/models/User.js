const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const contactSchema = new mongoose.Schema({
  name:  { type: String, required: true },
  phone: { type: String, required: true },
});

const userSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  email:    { type: String, required: true, unique: true, lowercase: true },
  phone:    { type: String, required: true },
  password: { type: String, required: true, select: false },
  guardians: [contactSchema],           // personal emergency contacts
  createdAt: { type: Date, default: Date.now },
});

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.matchPassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

module.exports = mongoose.model("User", userSchema);
