// ✅ Crop Calendars - yearly guide with tasks per month

const cropCalendars = {
  wheat: [
    { month: "November", task: "Sowing" },
    { month: "December", task: "Irrigation" },
    { month: "January", task: "Weeding & Fertilization" },
    { month: "March", task: "Harvesting" }
  ],
  rice: [
    { month: "June", task: "Nursery preparation" },
    { month: "July", task: "Transplanting" },
    { month: "August", task: "Irrigation" },
    { month: "October", task: "Harvesting" }
  ],
  maize: [
    { month: "June", task: "Sowing" },
    { month: "July", task: "Weeding" },
    { month: "September", task: "Fertilization" },
    { month: "November", task: "Harvesting" }
  ],
  sugarcane: [
    { month: "February", task: "Planting" },
    { month: "April", task: "Weeding" },
    { month: "July", task: "Irrigation" },
    { month: "December", task: "Harvesting" }
  ],
  barley: [
    { month: "November", task: "Sowing" },
    { month: "December", task: "Irrigation" },
    { month: "February", task: "Weeding" },
    { month: "April", task: "Harvesting" }
  ],
  pulses: [
    { month: "October", task: "Sowing" },
    { month: "December", task: "Weeding" },
    { month: "February", task: "Irrigation" },
    { month: "March", task: "Harvesting" }
  ],
  oilseeds: [
    { month: "July", task: "Sowing" },
    { month: "August", task: "Irrigation" },
    { month: "October", task: "Weeding" },
    { month: "January", task: "Harvesting" }
  ],
  cotton: [
    { month: "May", task: "Sowing" },
    { month: "July", task: "Irrigation" },
    { month: "September", task: "Pest Control" },
    { month: "November", task: "Harvesting" }
  ],
  millets: [
    { month: "June", task: "Sowing" },
    { month: "July", task: "Weeding" },
    { month: "August", task: "Fertilization" },
    { month: "October", task: "Harvesting" }
  ]
};
const getCalendar = (req, res) => {
  const crop = req.params.crop.toLowerCase().trim();

  if (cropCalendars[crop]) {
    return res.json({ crop, calendar: cropCalendars[crop] });
  }
  return res
    .status(404)
    .json({ message: `No calendar found for crop: ${crop}` });
};

module.exports = { getCalendar };