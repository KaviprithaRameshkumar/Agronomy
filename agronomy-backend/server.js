const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(cors({
  origin: "http://localhost:5173",  // frontend
  methods: ["GET", "POST"],
}));
app.use(express.json());
let vendors = [
  {
    id: 1,
    name: "Farm Fresh Suppliers",
    company: "Green Valley Co.",
    crops: ["Tomatoes", "Lettuce", "Carrots"],
    contact: "farmfresh@email.com",
    phone: "+1-555-0123",
    location: "California, USA",
    rating: 4.5,
    verified: true,
  },
  {
    id: 2,
    name: "Organic Harvest",
    company: "Pure Earth Farms",
    crops: ["Wheat", "Corn", "Soybeans"],
    contact: "organic@harvest.com",
    phone: "+1-555-0456",
    location: "Iowa, USA",
    rating: 4.8,
    verified: true,
  },
  {
    id: 3,
    name: "Local Produce Hub",
    company: "Community Gardens LLC",
    crops: ["Apples", "Oranges", "Berries"],
    contact: "local@produce.com",
    phone: "+1-555-0789",
    location: "Florida, USA",
    rating: 4.2,
    verified: false,
  },
];

// ✅ Routes
app.get("/api/vendors", (req, res) => {
  res.json(vendors);
});

app.get("/api/vendors/:id", (req, res) => {
  const vendor = vendors.find((v) => v.id === parseInt(req.params.id));
  if (!vendor) {
    return res.status(404).json({ message: "Vendor not found" });
  }
  res.json(vendor);
});

app.post("/api/vendors", (req, res) => {
  const newVendor = {
    id: vendors.length + 1,
    ...req.body,
    rating: 0,
    verified: false,
  };
  vendors.push(newVendor);
  res.status(201).json(newVendor);
});

// ✅ Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("✅ Connected to MongoDB"))
.catch((err) => {
  console.error("❌ MongoDB connection error:", err.message);
  process.exit(1);
});

// ✅ Routes
const vendorRoutes = require("./routes/vendorRoutes");
const cropRoutes = require("./routes/cropRoutes");
const calendarRoutes = require("./routes/calendarRoutes"); // 👈 added

app.use("/api/vendors", vendorRoutes);
app.use("/api/crops", cropRoutes);
app.use("/api/calendar", calendarRoutes); // 👈 mounted

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Server is running",
    timestamp: new Date().toISOString(),
  });
});

// Default route
app.get("/", (req, res) => {
  res.json({
    message: "Agronomy Market Connect API",
    version: "1.0.0",
    endpoints: {
      vendors: "/api/vendors",
      crops: {
        recommend: "/api/crops/recommend",
      },
      calendar: "/api/calendar/:crop",
      health: "/api/health",
    },
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: "Something went wrong!",
    error:
      process.env.NODE_ENV === "development"
        ? err.message
        : "Internal server error",
  });
});

// Import scheduler (if you have reminders)
require("./reminderScheduler");

// Start server
app.listen(PORT, () => {
  console.log(`🌱 Market Connect API running on http://localhost:${PORT}`);
  console.log(`📋 Endpoints available:`);
  console.log(`   GET  /api/vendors`);
  console.log(`   GET  /api/vendors/:id`);
  console.log(`   POST /api/vendors`);
  console.log(`   POST /api/crops/recommend`);
  console.log(`   GET  /api/calendar/:crop`);
});
