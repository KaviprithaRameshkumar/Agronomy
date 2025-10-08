// reminderScheduler.js
const cron = require("node-cron");
const Reminder = require("./models/Reminder");
const twilio = require("twilio");
require("dotenv").config();

const client = twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);
const FROM = process.env.TWILIO_PHONE;
const DEFAULT_PHONE = process.env.FARMER_PHONE || null;

// Run daily at 09:00 Asia/Kolkata
cron.schedule("0 9 * * *", async () => {
  try {
    console.log("🔔 Reminder job running (Asia/Kolkata)");

    const now = new Date();
    // check reminders due today or within next 2 days
    const windowEnd = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);

    const dueReminders = await Reminder.find({
      dueDate: { $gte: now, $lte: windowEnd },
      sent: false
    });

    for (const r of dueReminders) {
      const to = r.phone || DEFAULT_PHONE;
      if (!to) {
        console.log("No phone to send reminder for", r._id);
        continue;
      }

      const body = `📢 Reminder for ${r.crop} (${r.month}): ${r.task}. Note: ${r.reminderText}`;

      try {
        await client.messages.create({
          body,
          from: FROM,
          to
        });
        console.log("SMS sent to", to, "for", r.crop, r.month);
        r.sent = true;
        await r.save();
      } catch (smsErr) {
        console.error("SMS error:", smsErr.message || smsErr);
      }
    }
  } catch (err) {
    console.error("Reminder scheduler error:", err);
  }
}, { timezone: "Asia/Kolkata" });

module.exports = {}; // no API; just require this file from server.js to start the job
