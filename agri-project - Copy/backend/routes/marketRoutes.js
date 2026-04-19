const express = require("express");

const router = express.Router();

const prices = [
  { market: "Delhi Mandi", crop: "Wheat", price: 2500 },
  { market: "Ludhiana Mandi", crop: "Rice", price: 3400 },
  { market: "Nagpur Mandi", crop: "Corn", price: 2200 },
  { market: "Jaipur Mandi", crop: "Soybean", price: 4200 },
  { market: "Varanasi Mandi", crop: "Potato", price: 1400 }
];

router.get("/", (req, res) => {
  res.json(prices);
});

module.exports = router;
module.exports.prices = prices;
