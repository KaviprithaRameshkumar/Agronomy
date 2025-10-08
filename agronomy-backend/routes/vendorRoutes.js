const express = require("express");
const router = express.Router();

const { getVendors, createVendor } = require("../controllers/vendorController");

// GET /api/vendors
router.get("/", getVendors);

// POST /api/vendors
router.post("/", createVendor);

module.exports = router;





