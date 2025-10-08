const mongoose = require('mongoose');

const vendorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  company: { type: String, required: true },
  crops: [{ type: String, required: true }],
  contact: { type: String, required: true }
});

module.exports = mongoose.model('Vendor', vendorSchema);

