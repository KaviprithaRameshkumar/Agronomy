import React, { useState } from "react";
import "./CropRecommendation.module.css";  // 👈 Import CSS here

export default function CropRecommendation() {
  const [formData, setFormData] = useState({
    soilType: "",
    location: "",
    waterAvailability: "",
    investment: "",
    area: ""
  });
  const [result, setResult] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch("http://localhost:5000/api/crops/recommend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData)
    });
    const data = await res.json();
    setResult(data);
  };

  return (
    <div className="crop-recommendation">
      <h1>Crop Recommendation</h1><br></br><br></br>
      <form onSubmit={handleSubmit}>
        <input name="soilType" placeholder="Soil Type" onChange={handleChange} /><br></br><br></br>
        <input name="location" placeholder="Location" onChange={handleChange} /><br></br><br></br>
        <input name="waterAvailability" placeholder="Water Availability" onChange={handleChange} /><br></br><br></br>
        <input name="investment" placeholder="Investment" onChange={handleChange} /><br></br><br></br>
        <input name="area" placeholder="Farm Area" onChange={handleChange} /><br></br><br></br>
        <button type="submit">Get Recommendation</button>
      </form>

      {result && (
        <div className="result">
          <h2>Recommended Crop: {result.recommendedCrop}</h2>
          <p>{result.profitability}</p>
        </div>
      )}
    </div>
  );
}
