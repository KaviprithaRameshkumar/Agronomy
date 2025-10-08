import { useState } from "react";

const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export default function SeasonalCalendar() {
  const [crop, setCrop] = useState("");
  const [calendar, setCalendar] = useState([]);

  const fetchCalendar = async () => {
    if (!crop) return;
    try {
      const res = await fetch(`http://localhost:5000/api/calendar/${crop}`);
      const data = await res.json();
      setCalendar(data.calendar || []);
    } catch (err) {
      console.error("Error fetching calendar:", err);
    }
  };

  // 🔑 Convert backend data into lookup by month
  const taskMap = {};
  calendar.forEach((item) => {
    taskMap[item.month.toLowerCase()] = item.task;
  });

  return (
    <div style={{ padding: "20px", maxWidth: "900px", margin: "0 auto" }}>
      <h1 style={{ textAlign: "center" }}>📅 Seasonal Calendar</h1>

      {/* Dropdown */}
      <div style={{ textAlign: "center", marginBottom: "20px" }}>
        <label style={{ marginRight: "10px" }}>Select Crop: </label>
        <select
          value={crop}
          onChange={(e) => setCrop(e.target.value)}
          style={{ padding: "8px", borderRadius: "5px" }}
        >
          <option value="">-- Choose a crop --</option>
          <option value="wheat">Wheat</option>
          <option value="rice">Rice</option>
          <option value="maize">Maize</option>
          <option value="sugarcane">Sugarcane</option>
          <option value="barley">Barley</option>
          <option value="pulses">Pulses</option>
          <option value="oilseeds">Oilseeds</option>
          <option value="cotton">Cotton</option>
          <option value="millets">Millets</option>
        </select>

        <button
          onClick={fetchCalendar}
          style={{
            padding: "8px 15px",
            marginLeft: "10px",
            background: "#4CAF50",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer"
          }}
        >
          Get Calendar
        </button>
      </div>

      {/* Yearly Grid */}
      {calendar.length > 0 && (
        <div style={{ marginTop: "30px" }}>
          <h2 style={{ textAlign: "center" }}>
            🌾 Yearly Guide for <span style={{ color: "#4CAF50" }}>{crop}</span>
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: "15px",
              marginTop: "20px"
            }}
          >
            {months.map((month, idx) => {
              const task = taskMap[month.toLowerCase()];
              return (
                <div
                  key={idx}
                  style={{
                    border: "2px solid #ccc",
                    borderRadius: "10px",
                    padding: "15px",
                    textAlign: "center",
                    background: task ? "#e8f5e9" : "#f9f9f9",
                    boxShadow: task ? "0 0 10px #4CAF50" : "none",
                    transition: "0.3s"
                  }}
                >
                  <h3 style={{ margin: "0 0 10px 0" }}>{month}</h3>
                  <p style={{ fontSize: "14px", color: task ? "#2e7d32" : "#999" }}>
                    {task || "No activity"}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}