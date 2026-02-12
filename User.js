const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true, unique: true },
  email: { type: String },
  password: { type: String, required: true },
  freeTrialUsed: { type: Boolean, default: false },
  freeTrialDate: { type: Date },
  role: { type: String, default: "user" }, // user | admin
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("User", userSchema);
