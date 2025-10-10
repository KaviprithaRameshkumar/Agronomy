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
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleDownload = () => {
    if (!recommendations || recommendations.length === 0) return;
    // Build CSV rows with proper escaping
    const rows = [
      ["Crop Name", "Cultivation Tips", "Estimated Profit", "Reason for Recommendation"],
      ...recommendations.map(r => [r.cropName, r.cultivationTips, r.estimatedProfit, r.reasoning])
    ];

    const csv = rows.map(row => row.map(cell => {
      const v = cell == null ? '' : String(cell);
      return '"' + v.replace(/"/g, '""') + '"';
    }).join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'crop_recommendations.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      console.log('Sending data:', formData);
      const res = await fetch("http://localhost:5000/recommend-crops", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(formData)
      });
      
      const text = await res.text();
      console.log('Raw response:', text);
      
      if (!res.ok) {
        throw new Error(`Server error: ${text}`);
      }
      
      const data = JSON.parse(text);
      console.log('Parsed recommendations:', data);
      setRecommendations(data);
      // trigger animation after recommendations are ready
      setTimeout(() => setSubmitted(true), 50);
    } catch (err) {
      console.error('Error details:', err);
      setError(err.message || 'Failed to get recommendations. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.cropRecommendation}>
      <h1>Crop Recommendation</h1>
      <div className={`${styles.stage} ${submitted ? styles.submitted : ''}`}>
        <form
          onSubmit={handleSubmit}
          className={`${styles.recommendationForm} ${submitted ? styles.formShift : ''}`}>
          <h3>Crop Input</h3>
          <div className={styles.formGroup}>
            <label>Soil Type: </label>
            <input 
              name="soiltype" 
              placeholder="*(e.g., Clay, Sandy, Loamy)" 
              value={formData.soiltype}
              onChange={handleChange} 
              className={styles.input}
              required
            />
          </div>
          <div className={styles.formGroup}>
            <label>Location: </label>
            <input 
              name="location" 
              placeholder="*(e.g., Erode, Salem, Trichy)" 
              value={formData.location}
              onChange={handleChange} 
              className={styles.input}
              required
            />
          </div>
          <div className={styles.formGroup}>
            <label>Water Availability: </label>
            <input 
              name="water" 
              placeholder="*(e.g., Good/Medium/Low)" 
              value={formData.water}
              onChange={handleChange} 
              className={styles.input}
              required
            />
          </div>
          <div className={styles.formGroup}>
            <label>Investment Amount: (in INR) </label>
            <input 
              name="investment" 
              placeholder="(e.g., 10000, 23000)" 
              value={formData.investment}
              onChange={handleChange} 
              className={styles.input}
              type="number"
            />
          </div>
          <div className={styles.formGroup}>
            <label>Farm Area: (in acres) </label>
            <input 
              name="area" 
              placeholder="(e.g., 2, 4.5, 8.35)" 
              value={formData.area}
              onChange={handleChange} 
              className={styles.input}
              type="number"
            />
          </div>
          <br />
          <button 
            type="submit" 
            disabled={isLoading}
            className={styles.submitButton}
          >
            {isLoading ? 'Getting Recommendations...' : 'Get Recommendations'}
          </button>
        </form>

      {error && (
        <div className={styles.errorMessage}>
          {error}
        </div>
      )}

      {recommendations && (
        <div className={styles.recommendations}>
          <h2>Recommended Crops</h2>
          <div className={styles.tableContainer}>
            <table className={styles.recommendationTable}>
              <thead>
                <tr>
                  <th>Crop Name</th>
                  <th>Cultivation Tips</th>
                  <th>Estimated Profit</th>
                  <th>Possible Risks</th>
                </tr>
              </thead>
              <tbody>
                {recommendations.map((crop, index) => (
                  <tr key={index} className={styles.tableRow}>
                    <td>{crop.cropName}</td>
                    <td>{crop.cultivationTips}</td>
                    <td>{crop.estimatedProfit}</td>
                    <td>{crop.risks}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button
            className={styles.downloadButton}
            onClick={handleDownload}
            disabled={isLoading || !recommendations || recommendations.length === 0}
          >
            Download CSV
          </button>
        </div>
      )}
      </div>
    </div>
  );
}
