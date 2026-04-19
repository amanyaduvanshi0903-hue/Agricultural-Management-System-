const express = require("express");
const router = express.Router();
const Farmer = require("../models/Farmer");

router.post("/", async (req, res) => {
  const farmer = new Farmer(req.body);
  await farmer.save();
  res.json(farmer);
});

router.get("/", async (req, res) => {
  const farmers = await Farmer.find();
  res.json(farmers);
});

module.exports = router;
