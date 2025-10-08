import React, { useState } from "react";
import styles from "./CropRecommendation.module.css";

export default function CropRecommendation() {
  const [formData, setFormData] = useState({
    soiltype: "",
    location: "",
    water: "",
    investment: "",
    area: ""
  });
  const [recommendations, setRecommendations] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("http://localhost:5000/recommend-crops", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      
      if (!res.ok) {
        throw new Error('Failed to get recommendations');
      }
      
      const data = await res.json();
      setRecommendations(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.cropRecommendation}>
      <h1>Crop Recommendation</h1>
      <form onSubmit={handleSubmit} className="recommendation-form">
        <div className="form-group">
          <input 
            name="soiltype" 
            placeholder="Soil Type (e.g., Clay, Sandy, Loamy)" 
            value={formData.soiltype}
            onChange={handleChange} 
            required 
          />
        </div>
        <div className="form-group">
          <input 
            name="location" 
            placeholder="Location (State/District)" 
            value={formData.location}
            onChange={handleChange} 
            required 
          />
        </div>
        <div className="form-group">
          <input 
            name="water" 
            placeholder="Water Availability (Good/Medium/Low)" 
            value={formData.water}
            onChange={handleChange} 
            required 
          />
        </div>
        <div className="form-group">
          <input 
            name="investment" 
            placeholder="Investment Amount (in INR)" 
            value={formData.investment}
            onChange={handleChange} 
            type="number"
            required 
          />
        </div>
        <div className="form-group">
          <input 
            name="area" 
            placeholder="Farm Area (in acres)" 
            value={formData.area}
            onChange={handleChange} 
            type="number"
            required 
          />
        </div>
        <button type="submit" disabled={isLoading}>
          {isLoading ? 'Getting Recommendations...' : 'Get Recommendations'}
        </button>
      </form>

      {error && (
        <div className="error-message">
          Error: {error}
        </div>
      )}

      {recommendations && (
        <div className="recommendations">
          <h2>Recommended Crops</h2>
          {recommendations.map((crop, index) => (
            <div key={index} className="recommendation-card">
              <h3>{crop.cropName}</h3>
              <p><strong>Estimated Profit:</strong> {crop.estimatedProfit}</p>
              <p><strong>Why This Crop:</strong> {crop.reasoning}</p>
              <p><strong>Cultivation Tips:</strong> {crop.cultivationTips}</p>
              <p><strong>Potential Risks:</strong> {crop.risks}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
