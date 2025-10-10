import React, { useState } from "react";
import "./SeasonalCalendar.css";

export default function SeasonalCalendar() {
  const [cropName, setCropName] = useState("");
  const [calendarData, setCalendarData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      console.log('Sending request for crop:', cropName);
      const res = await fetch("http://localhost:5000/seasonal-calendar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({ cropName })
      });

      const data = await res.json();
      console.log('Received calendar data:', data);
      
      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch calendar data');
      }

      setCalendarData(data);
    } catch (err) {
      console.error('Error fetching calendar:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="seasonal-calendar">
      <h1>🌾 Seasonal Calendar</h1>
      <form onSubmit={handleSubmit} className="calendar-form">
        <div className="form-group">
          <label>Enter the Crop name:</label>
          <input
            type="text"
            value={cropName}
            onChange={(e) => setCropName(e.target.value)}
            placeholder="(e.g., Rice, Wheat, Paddy, Potato)"
            required
          />
          <button type="submit" disabled={isLoading || !cropName}>
            {isLoading ? 'Loading...' : 'Get Calendar'}
          </button>
        </div>
    
      </form>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {calendarData && (
        <div className="calendar-result">
          <h2>🌱 {calendarData.cropName} Growing Calendar</h2>
          
          <div className="calendar-details">
            <div className="season-block">
              <h3>🌿 Sowing Season</h3>
              <div className="schedule-item">
                <h4>Months: {calendarData.sowingMonths.join(", ")}</h4>
                <p className="schedule-details">Soil moisture and temperature during these months are typically optimal for germination, helping seedlings establish strong roots.</p>
                <ul className="schedule-benefits">
                  <li>Improves germination and stand uniformity.</li>
                  <li>Reduces early pest/disease pressure and increases yield potential.</li>
                </ul>
              </div>
            </div>

            <div className="season-block">
              <h3>🧪 Fertilizer Schedule</h3>
              {calendarData.fertilizerSchedule.map((schedule, index) => (
                <div key={`fertilizer-${index}`} className="schedule-item">
                  <h4>{schedule.type}</h4>
                  <p className="schedule-months">Months: {schedule.months.join(", ")}</p>
                  <p className="schedule-details">{schedule.details}</p>
                </div>
              ))}
            </div>

            <div className="season-block">
              <h3>🌡️ Pesticide Schedule</h3>
              {calendarData.pesticideSchedule.map((schedule, index) => (
                <div key={`pesticide-${index}`} className="schedule-item">
                  <h4>{schedule.type}</h4>
                  <p className="schedule-months">Months: {schedule.months.join(", ")}</p>
                  <p className="schedule-details">{schedule.details}</p>
                </div>
              ))}
            </div>

            <div className="season-block">
              <h3>🌾 Harvesting Season</h3>
              <div className="schedule-item">
                <h4>Months: {calendarData.harvestingMonths.join(", ")}</h4>
                <p className="schedule-details">Harvesting in these months ensures crops reach ideal moisture and quality for storage and sale, minimizing field losses.</p>
                <ul className="schedule-benefits">
                  <li>Reduces post-harvest losses and spoilage.</li>
                  <li>Maintains quality for better market prices.</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="calendar-notes">
            <h3>📝 Notes</h3>
            <p>{calendarData.notes}</p>
          </div>
        </div>
      )}
    </div>
  );
}