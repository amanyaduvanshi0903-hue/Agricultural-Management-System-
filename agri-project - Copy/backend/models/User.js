const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: String,
  phone: { type: String, unique: true },
  password: String,
  role: { type: String, enum: ["Farmer", "Admin"], default: "Farmer" }
});

module.exports = mongoose.model("User", userSchema);
