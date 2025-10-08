const mongoose = require("mongoose");

const reminderSchema = new mongoose.Schema({
  crop: { type: String, required: true },
  month: { type: String, required: true },
  task: { type: String, required: true },
  reminderText: { type: String, required: true },
  dueDate: { type: Date, required: true },
  phone: { type: String },      // farmer's phone (if available)
  sent: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Reminder", reminderSchema);