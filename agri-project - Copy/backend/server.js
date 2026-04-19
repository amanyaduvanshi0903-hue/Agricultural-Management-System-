const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

mongoose.connect("mongodb://127.0.0.1:27017/agriDB")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

app.use("/auth", require("./routes/authRoutes"));
app.use("/farmers", require("./routes/farmerRoutes"));
app.use("/crops", require("./routes/cropRoutes"));
app.use("/market-prices", require("./routes/marketRoutes"));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

app.get("/database", async (req, res) => {
  try {
    const farmers = await require("./models/Farmer").find();
    const crops = await require("./models/Crop").find();
    const users = await require("./models/User").find({}, { password: 0 }); // Exclude password
    const marketPrices = require("./routes/marketRoutes").prices; // Static data

    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>AgriSmart Database</title>
      <style>
        body { font-family: Arial; margin: 20px; background: #f4f9f4; }
        h1 { color: #2e7d32; }
        table { border-collapse: collapse; width: 100%; margin: 20px 0; background: white; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background: #2e7d32; color: white; }
        .section { margin-bottom: 40px; }
      </style>
    </head>
    <body>
      <h1>AgriSmart Database Viewer</h1>
      
      <div class="section">
        <h2>Users</h2>
        <table>
          <tr><th>Name</th><th>Phone</th><th>Role</th></tr>
          ${users.map(u => `<tr><td>${u.name}</td><td>${u.phone}</td><td>${u.role}</td></tr>`).join('')}
        </table>
      </div>
      
      <div class="section">
        <h2>Farmers</h2>
        <table>
          <tr><th>Name</th><th>Phone</th><th>Location</th><th>Land Size</th></tr>
          ${farmers.map(f => `<tr><td>${f.name}</td><td>${f.phone}</td><td>${f.location}</td><td>${f.landSize}</td></tr>`).join('')}
        </table>
      </div>
      
      <div class="section">
        <h2>Crops</h2>
        <table>
          <tr><th>Crop Name</th><th>Farmer</th><th>Quantity</th><th>Sow Date</th><th>Harvest Date</th><th>Status</th></tr>
          ${crops.map(c => `<tr><td>${c.cropName}</td><td>${c.farmerName}</td><td>${c.quantity}</td><td>${c.sowDate}</td><td>${c.harvestDate}</td><td>${c.status}</td></tr>`).join('')}
        </table>
      </div>
      
      <div class="section">
        <h2>Market Prices</h2>
        <table>
          <tr><th>Market</th><th>Crop</th><th>Price</th></tr>
          ${marketPrices.map(p => `<tr><td>${p.market}</td><td>${p.crop}</td><td>${p.price}</td></tr>`).join('')}
        </table>
      </div>
      
      <a href="/">Back to App</a>
    </body>
    </html>`;
    
    res.send(html);
  } catch (error) {
    res.status(500).send("Error loading database");
  }
});

app.listen(5000, () => console.log("Server running on port 5000"));
