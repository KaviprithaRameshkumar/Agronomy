const recommendCrop = (req, res) => {
  console.log("📩 Received body:", req.body); // 👈 log request body

  const { soilType, location, waterAvailability, investment, area } = req.body;

  let crop = "Wheat";
  if (soilType === "sandy" && waterAvailability === "low") crop = "Millets";
  if (soilType === "clay" && waterAvailability === "high") crop = "Rice";

  res.json({
    recommendedCrop: crop,
    profitability: "Estimated 15% ROI based on local mandi prices"
  });
};

module.exports = { recommendCrop };

