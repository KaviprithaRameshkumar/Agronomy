const express = require("express");

const router = express.Router();

router.get("/", (req, res) => {
  res.json({ message: "Market prices will come here" });
});

module.exports = router;
