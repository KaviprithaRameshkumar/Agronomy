import express from 'express';

const router = express.Router();

// In-memory vendor list (sample data copied from agronomy-backend)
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

// GET / - list vendors
// GET / - list vendors
// Supports optional query params: crop, location, verified
router.get('/', (req, res) => {
  try {
    const { crop, location, verified } = req.query;
    let results = vendors.slice();

    if (crop) {
      const c = crop.toLowerCase();
      results = results.filter(v => v.crops.some(k => k.toLowerCase().includes(c)));
    }

    if (location) {
      const loc = location.toLowerCase();
      results = results.filter(v => (v.location || '').toLowerCase().includes(loc));
    }

    if (verified === 'true' || verified === 'false') {
      const ver = verified === 'true';
      results = results.filter(v => v.verified === ver);
    }

    // Return array directly to match frontend expectations
    res.json(results);
  } catch (err) {
    console.error('Error in GET /api/vendors:', err);
    res.status(500).json({ message: 'Failed to fetch vendors' });
  }
});

// GET /:id - single vendor
router.get('/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const vendor = vendors.find((v) => v.id === id);
  if (!vendor) return res.status(404).json({ message: 'Vendor not found' });
  res.json(vendor);
});

// POST / - create vendor
// POST / - create vendor
router.post('/', (req, res) => {
  try {
    const body = req.body || {};
    const newVendor = {
      id: vendors.length + 1,
      name: body.name || 'Unnamed Vendor',
      company: body.company || '',
      crops: Array.isArray(body.crops) ? body.crops : (body.crops ? String(body.crops).split(',').map(s => s.trim()) : []),
      contact: body.contact || '',
      phone: body.phone || '',
      location: body.location || '',
      rating: body.rating || 0,
      verified: body.verified || false,
    };

    vendors.push(newVendor);

    // Return object shape expected by frontend
    res.status(201).json({ success: true, vendor: newVendor });
  } catch (err) {
    console.error('Error in POST /api/vendors:', err);
    res.status(500).json({ success: false, message: 'Failed to create vendor' });
  }
});

export default router;
