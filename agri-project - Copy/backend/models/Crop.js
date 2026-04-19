const mongoose = require("mongoose");

const cropSchema = new mongoose.Schema({
  cropName: String,
  farmerName: String,
  quantity: Number,
  sowDate: String,
  harvestDate: String,
  status: {
    type: String,
    enum: ["Planted", "Growing", "Ready", "Delivered"],
    default: "Planted"
  }
});

module.exports = mongoose.model("Crop", cropSchema);
