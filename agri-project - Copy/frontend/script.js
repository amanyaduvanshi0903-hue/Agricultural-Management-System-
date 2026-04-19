const API_BASE = "/";
const FARMER_API = "farmers";
const AUTH_API = "auth";
const CROP_API = "crops";
const MARKET_API = "market-prices";

let currentUser = JSON.parse(localStorage.getItem("agriUser")) || null;
const chartCanvas = document.getElementById("chart");
const chart = new Chart(chartCanvas, {
  type: "bar",
  data: {
    labels: ["Wheat", "Rice", "Corn"],
    datasets: [{ label: "Quantity", backgroundColor: "#4caf50", data: [0, 0, 0] }]
  },
  options: {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true } }
  }
});

function showMessage(containerId, text, type = "success") {
  const container = document.getElementById(containerId);
  container.innerText = text;
  container.className = `message ${type}`;
  setTimeout(() => {
    if (container.innerText === text) {
      container.innerText = "";
      container.className = "message";
    }
  }, 4000);
}

function setView() {
  const authSection = document.getElementById("authSection");
  const dashboardSection = document.getElementById("dashboardSection");
  const userName = document.getElementById("userName");
  const userRole = document.getElementById("userRole");
  const adminPanel = document.getElementById("adminPanel");

  if (currentUser) {
    authSection.classList.add("hidden");
    dashboardSection.classList.remove("hidden");
    userName.innerText = currentUser.name;
    userRole.innerText = currentUser.role;
    adminPanel.classList.toggle("hidden", currentUser.role !== "Admin");
    loadDashboard();
  } else {
    authSection.classList.remove("hidden");
    dashboardSection.classList.add("hidden");
  }
}

async function signUp() {
  const name = document.getElementById("signupName").value.trim();
  const phone = document.getElementById("signupPhone").value.trim();
  const password = document.getElementById("signupPassword").value;
  const role = document.getElementById("signupRole").value;

  try {
    const res = await fetch(`${API_BASE}${AUTH_API}/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone, password, role })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Signup failed");

    currentUser = data.user;
    localStorage.setItem("agriUser", JSON.stringify(currentUser));
    showMessage("authMessage", "Signup successful. Welcome!", "success");
    setView();
  } catch (error) {
    showMessage("authMessage", error.message, "error");
  }
}

async function login() {
  const phone = document.getElementById("loginPhone").value.trim();
  const password = document.getElementById("loginPassword").value;

  try {
    const res = await fetch(`${API_BASE}${AUTH_API}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Login failed");

    currentUser = data.user;
    localStorage.setItem("agriUser", JSON.stringify(currentUser));
    showMessage("authMessage", "Login successful.", "success");
    setView();
  } catch (error) {
    showMessage("authMessage", error.message, "error");
  }
}

function logout() {
  currentUser = null;
  localStorage.removeItem("agriUser");
  setView();
}

async function loadDashboard() {
  const [farmerRes, cropRes, marketRes] = await Promise.all([
    fetch(`${API_BASE}${FARMER_API}`),
    fetch(`${API_BASE}${CROP_API}`),
    fetch(`${API_BASE}${MARKET_API}`)
  ]);

  const farmers = farmerRes.ok ? await farmerRes.json() : [];
  const crops = cropRes.ok ? await cropRes.json() : [];
  const marketPrices = marketRes.ok ? await marketRes.json() : [];

  document.getElementById("totalFarmers").innerText = farmers.length;
  document.getElementById("totalCrops").innerText = crops.length;
  const activeDeliveries = crops.filter(c => c.status !== "Delivered").length;
  document.getElementById("activeDeliveries").innerText = activeDeliveries;
  document.getElementById("priceAlerts").innerText = marketPrices.filter(p => p.price > 3000).length;

  renderFarmerList(farmers);
  renderMarketTable(marketPrices);
  renderAlerts(marketPrices, crops);
  updateChart(crops);
}

function renderFarmerList(farmers) {
  const list = document.getElementById("farmerList");
  list.innerHTML = "";
  if (farmers.length === 0) {
    list.innerHTML = "<p>No farmer records available yet.</p>";
    return;
  }
  farmers.forEach(f => {
    const div = document.createElement("div");
    div.className = "farm-row";
    div.innerHTML = `<strong>${f.name}</strong><span>${f.location || "No location"}</span>`;
    list.appendChild(div);
  });
}

function renderMarketTable(prices) {
  const tbody = document.getElementById("marketTable");
  tbody.innerHTML = "";
  prices.forEach(item => {
    const row = document.createElement("tr");
    row.innerHTML = `<td>${item.market}</td><td>${item.crop}</td><td>${item.price}</td>`;
    tbody.appendChild(row);
  });
}

function renderAlerts(prices, crops) {
  const list = document.getElementById("alertList");
  list.innerHTML = "";

  const highPrice = prices.filter(p => p.price > 3000);
  if (highPrice.length) {
    highPrice.forEach(p => {
      const li = document.createElement("li");
      li.innerText = `Good selling price: ${p.crop} at ${p.market} for ₹${p.price}`;
      list.appendChild(li);
    });
  }

  const readyCrops = crops.filter(c => c.status === "Ready");
  if (readyCrops.length) {
    readyCrops.forEach(c => {
      const li = document.createElement("li");
      li.innerText = `Harvest ready: ${c.cropName} by ${c.farmerName}`;
      list.appendChild(li);
    });
  }

  if (list.children.length === 0) {
    list.innerHTML = "<li>No alerts at the moment. Check prices and crop status regularly.</li>";
  }
}

function updateChart(crops) {
  const cropGroups = {};
  crops.forEach(c => {
    cropGroups[c.cropName] = (cropGroups[c.cropName] || 0) + Number(c.quantity || 0);
  });

  const labels = Object.keys(cropGroups).length ? Object.keys(cropGroups) : ["No data"];
  const data = Object.values(cropGroups).length ? Object.values(cropGroups) : [0];

  chart.data.labels = labels;
  chart.data.datasets[0].data = data;
  chart.update();
}

async function addFarmer() {
  const farmer = {
    name: document.getElementById("farmName").value.trim(),
    phone: document.getElementById("farmPhone").value.trim(),
    location: document.getElementById("farmLocation").value.trim(),
    landSize: Number(document.getElementById("farmLandSize").value)
  };

  try {
    const res = await fetch(`${API_BASE}${FARMER_API}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(farmer)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Unable to add farmer");

    showMessage("farmerMessage", "Farmer record added.", "success");
    loadDashboard();
  } catch (error) {
    showMessage("farmerMessage", error.message, "error");
  }
}

async function addCrop() {
  const crop = {
    cropName: document.getElementById("cropName").value.trim(),
    quantity: Number(document.getElementById("cropQuantity").value),
    sowDate: document.getElementById("cropSowDate").value,
    harvestDate: document.getElementById("cropHarvestDate").value,
    farmerName: currentUser ? currentUser.name : "Unknown"
  };

  try {
    const res = await fetch(`${API_BASE}${CROP_API}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(crop)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Unable to add crop");

    showMessage("cropMessage", "Crop entry saved.", "success");
    loadDashboard();
  } catch (error) {
    showMessage("cropMessage", error.message, "error");
  }
}

setView();
