const express = require("express");
const { getCalendar } = require("../controllers/calendarController");

const router = express.Router();

router.get("/:crop", getCalendar);

module.exports = router;
